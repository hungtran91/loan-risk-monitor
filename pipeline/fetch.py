"""Download the SBA 7(a) FOIA files (milestone M1, rules N4 and N5).

Finds the files through the dataset's CKAN API on data.sba.gov (the same list the
dataset page shows), keeps the three 7(a) files that start in FY2000 or later plus
the data dictionary, checks that the three share one as-of date, and downloads
them to a folder on the runner. Nothing here is ever committed (N4): the folder
is git-ignored and the raw-file guard runs after this script.

Stops early, without downloading, when the as-of date equals the one recorded in
data/meta.json, unless --force is given.

Run from the repo root: python pipeline/fetch.py --out data/raw [--force]
Standard library only, so the job needs no pip install.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path

DATASET_ID = "7a-504-foia"
API_URL = f"https://data.sba.gov/api/3/action/package_show?id={DATASET_ID}"
PAGE_URL = f"https://data.sba.gov/dataset/{DATASET_ID}"
ALLOWED_HOST = "data.sba.gov"
USER_AGENT = "loan-risk-monitor-fetch/1.0"

# e.g. FOIA_7a_FY2000_FY2009_asof_260930.csv, FOIA_7a_FY2020_Present_asof_260930.csv
SEVEN_A_FILE = re.compile(
    r"^FOIA_7a_FY(?P<start>\d{4})_(?:FY\d{4}|Present)_asof_(?P<asof>\d{6})\.csv$",
    re.IGNORECASE,
)
DICTIONARY_FILE = re.compile(r"^7a_504_foia_data_dictionary\.xlsx$", re.IGNORECASE)

FIRST_FISCAL_YEAR = 2000  # N5 and R2: approval years from FY2000
EXPECTED_7A_FILES = 3  # FY2000-2009, FY2010-2019, FY2020-Present

CHUNK = 1 << 20  # 1 MiB
TRIES = 3


class FetchError(RuntimeError):
    """The job must stop: files missing, dates differ, or a download failed."""


@dataclass(frozen=True)
class SbaFile:
    name: str
    url: str
    kind: str  # "7a" or "dictionary"
    start_fy: int | None = None
    asof: str | None = None  # YYMMDD


def file_name(url: str) -> str:
    return url.rstrip("/").rsplit("/", 1)[-1].split("?", 1)[0]


def pick_files(resource_urls: list[str]) -> tuple[list[SbaFile], str]:
    """Choose the files to download and return them with the shared as-of date.

    Raises FetchError when the set is not exactly what rule N5 expects.
    """
    seven_a: dict[str, SbaFile] = {}
    dictionary: SbaFile | None = None
    for url in resource_urls:
        if not url.lower().startswith(f"https://{ALLOWED_HOST}/"):
            continue
        name = file_name(url)
        if m := SEVEN_A_FILE.match(name):
            start = int(m["start"])
            if start >= FIRST_FISCAL_YEAR:
                seven_a[name] = SbaFile(name, url, "7a", start, m["asof"])
        elif DICTIONARY_FILE.match(name):
            dictionary = SbaFile(name, url, "dictionary")

    if len(seven_a) != EXPECTED_7A_FILES:
        found = ", ".join(sorted(seven_a)) or "none"
        raise FetchError(
            f"expected {EXPECTED_7A_FILES} 7(a) files from FY{FIRST_FISCAL_YEAR} on, found: {found}"
        )
    dates = {f.asof for f in seven_a.values()}
    if len(dates) != 1:
        raise FetchError(f"the 7(a) files have different as-of dates: {sorted(dates)} (rule N5)")
    if dictionary is None:
        raise FetchError("the data dictionary (7a_504_foia_data_dictionary.xlsx) is missing")

    files = sorted(seven_a.values(), key=lambda f: f.start_fy or 0) + [dictionary]
    return files, dates.pop()


LINK = re.compile(r'href="(https://data\.sba\.gov/[^"]+)"', re.IGNORECASE)


def resource_urls_from_page(html: str) -> list[str]:
    """Fallback: the download links on the dataset page itself."""
    return LINK.findall(html)


def resource_urls_from_api(payload: dict) -> list[str]:
    if not payload.get("success"):
        raise FetchError("the SBA API answered without success")
    return [r.get("url", "") for r in payload["result"].get("resources", [])]


def asof_label(asof: str) -> str:
    """260930 -> 2026-09-30"""
    return f"20{asof[0:2]}-{asof[2:4]}-{asof[4:6]}"


def recorded_asof(meta_path: Path) -> str | None:
    if not meta_path.exists():
        return None
    return json.loads(meta_path.read_text(encoding="utf-8")).get("asof")


def _open(url: str, timeout: float):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    return urllib.request.urlopen(req, timeout=timeout)


def get_text(url: str) -> str:
    last: Exception | None = None
    for attempt in range(1, TRIES + 1):
        try:
            with _open(url, timeout=60) as resp:
                return resp.read().decode("utf-8", errors="replace")
        except (urllib.error.URLError, TimeoutError) as exc:
            last = exc
            print(f"  try {attempt}/{TRIES} for {url} failed: {exc}", flush=True)
            if isinstance(exc, urllib.error.HTTPError) and exc.code == 404:
                break
            time.sleep(5 * attempt)
    raise FetchError(f"could not read {url}: {last}")


def get_json(url: str) -> dict:
    try:
        return json.loads(get_text(url))
    except json.JSONDecodeError as exc:
        raise FetchError(f"{url} did not answer with JSON: {exc}") from exc


def list_resource_urls() -> list[str]:
    """The file list from the CKAN API, or from the dataset page if the API fails."""
    try:
        print(f"Reading the file list: {API_URL}", flush=True)
        return resource_urls_from_api(get_json(API_URL))
    except FetchError as exc:
        print(f"  the API did not work ({exc}); reading the dataset page instead", flush=True)
    print(f"Reading the file list: {PAGE_URL}", flush=True)
    return resource_urls_from_page(get_text(PAGE_URL))


def download(f: SbaFile, out_dir: Path) -> tuple[int, str, int]:
    """Download one file. Returns (bytes, sha256, line count)."""
    target = out_dir / f.name
    last: Exception | None = None
    for attempt in range(1, TRIES + 1):
        try:
            digest = hashlib.sha256()
            size = 0
            lines = 0
            started = time.monotonic()
            with _open(f.url, timeout=120) as resp, target.open("wb") as out:
                while chunk := resp.read(CHUNK):
                    out.write(chunk)
                    digest.update(chunk)
                    size += len(chunk)
                    lines += chunk.count(b"\n")
            secs = time.monotonic() - started
            print(f"  {f.name}: {size:,} bytes in {secs:,.0f} s", flush=True)
            return size, digest.hexdigest(), lines
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last = exc
            print(f"  try {attempt}/{TRIES} for {f.name} failed: {exc}", flush=True)
            target.unlink(missing_ok=True)
            time.sleep(10 * attempt)
    raise FetchError(f"could not download {f.name}: {last}")


def write_outputs(values: dict[str, str]) -> None:
    path = os.environ.get("GITHUB_OUTPUT")
    if path:
        with open(path, "a", encoding="utf-8") as fh:
            for k, v in values.items():
                fh.write(f"{k}={v}\n")


def write_summary(text: str) -> None:
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as fh:
            fh.write(text + "\n")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", type=Path, default=Path("data/raw"))
    ap.add_argument("--meta", type=Path, default=Path("data/meta.json"))
    ap.add_argument("--force", action="store_true", help="download even if the as-of date is unchanged")
    args = ap.parse_args(argv)

    try:
        files, asof = pick_files(list_resource_urls())
        print(f"As-of date of the 7(a) files: {asof_label(asof)} ({asof})", flush=True)
        for f in files:
            print(f"  will use {f.name}", flush=True)

        previous = recorded_asof(args.meta)
        if previous == asof and not args.force:
            print(f"Nothing new: data/meta.json already has as-of {asof}. Stopping.", flush=True)
            write_outputs({"new_data": "false", "asof": asof})
            write_summary(f"No new SBA files (as-of {asof_label(asof)} already processed).")
            return 0

        args.out.mkdir(parents=True, exist_ok=True)
        print(f"Downloading {len(files)} files to {args.out}/ (runner only, never committed)", flush=True)
        rows = []
        total = 0
        for f in files:
            size, sha, lines = download(f, args.out)
            total += size
            shown = f"{lines:,}" if f.kind == "7a" else "–"
            rows.append(f"| {f.name} | {size:,} | {shown} | `{sha[:16]}` |")
        print(f"Done: {total:,} bytes in total, as-of {asof_label(asof)}", flush=True)
    except FetchError as exc:
        print(f"STOP: {exc}", file=sys.stderr, flush=True)
        write_summary(f"**Stopped:** {exc}")
        return 1

    write_outputs({"new_data": "true", "asof": asof})
    write_summary(
        "\n".join(
            [
                f"### SBA 7(a) download, as-of {asof_label(asof)}",
                "",
                "| File | Bytes | Lines | SHA-256 (start) |",
                "|---|---:|---:|---|",
                *rows,
                "",
                f"Total {total:,} bytes. Files stay on the runner (rule N4).",
            ]
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
