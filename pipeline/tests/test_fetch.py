"""Tests for pipeline/fetch.py. No network: the file list is a made-up fixture."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

import fetch

FIXTURE = Path(__file__).parent / "fixtures" / "ckan_package_show.json"
BASE = "https://data.sba.gov/sites/default/files/uploaded_resources/"


def fixture_urls() -> list[str]:
    return fetch.resource_urls_from_api(json.loads(FIXTURE.read_text(encoding="utf-8")))


def test_picks_three_7a_files_from_fy2000_and_the_dictionary():
    files, asof = fetch.pick_files(fixture_urls())
    assert asof == "260930"
    assert [f.name for f in files] == [
        "FOIA_7a_FY2000_FY2009_asof_260930.csv",
        "FOIA_7a_FY2010_FY2019_asof_260930.csv",
        "FOIA_7a_FY2020_Present_asof_260930.csv",
        "7a_504_foia_data_dictionary.xlsx",
    ]


def test_skips_fy1991_file_and_504_files():
    names = {f.name for f in fetch.pick_files(fixture_urls())[0]}
    assert not any("FY1991" in n or "_504_FY" in n for n in names)


def test_stops_when_as_of_dates_differ():
    urls = fixture_urls()
    urls = [u.replace("FY2020_Present_asof_260930", "FY2020_Present_asof_261231") for u in urls]
    with pytest.raises(fetch.FetchError, match="different as-of dates"):
        fetch.pick_files(urls)


def test_stops_when_a_7a_file_is_missing():
    urls = [u for u in fixture_urls() if "FY2010_FY2019" not in u]
    with pytest.raises(fetch.FetchError, match="expected 3"):
        fetch.pick_files(urls)


def test_stops_when_dictionary_is_missing():
    urls = [u for u in fixture_urls() if "dictionary" not in u]
    with pytest.raises(fetch.FetchError, match="dictionary"):
        fetch.pick_files(urls)


def test_ignores_links_on_other_hosts():
    urls = fixture_urls() + [
        "https://example.com/FOIA_7a_FY2000_FY2009_asof_270331.csv",
        "http://data.sba.gov/sites/default/files/uploaded_resources/FOIA_7a_FY2010_FY2019_asof_270331.csv",
    ]
    files, asof = fetch.pick_files(urls)
    assert asof == "260930"
    assert len(files) == 4


def test_api_failure_stops():
    with pytest.raises(fetch.FetchError):
        fetch.resource_urls_from_api({"success": False})


def test_asof_label():
    assert fetch.asof_label("260930") == "2026-09-30"


def test_stops_early_when_as_of_already_processed(tmp_path, monkeypatch):
    meta = tmp_path / "meta.json"
    meta.write_text(json.dumps({"asof": "260930"}), encoding="utf-8")
    monkeypatch.setattr(fetch, "get_text", lambda url: FIXTURE.read_text(encoding="utf-8"))

    def no_download(*args, **kwargs):
        raise AssertionError("must not download")

    monkeypatch.setattr(fetch, "download", no_download)
    out = tmp_path / "raw"
    assert fetch.main(["--out", str(out), "--meta", str(meta)]) == 0
    assert not out.exists()


def test_force_downloads_even_when_as_of_unchanged(tmp_path, monkeypatch):
    meta = tmp_path / "meta.json"
    meta.write_text(json.dumps({"asof": "260930"}), encoding="utf-8")
    monkeypatch.setattr(fetch, "get_text", lambda url: FIXTURE.read_text(encoding="utf-8"))
    got = []
    monkeypatch.setattr(fetch, "download", lambda f, out: got.append(f.name) or (10, "0" * 64, 1))
    assert fetch.main(["--out", str(tmp_path / "raw"), "--meta", str(meta), "--force"]) == 0
    assert len(got) == 4


def test_download_streams_to_file_and_counts(tmp_path, monkeypatch):
    body = b"a,b\n1,2\n3,4\n"

    class FakeResp:
        def __init__(self):
            self._parts = [body, b""]

        def read(self, n):
            return self._parts.pop(0)

        def __enter__(self):
            return self

        def __exit__(self, *exc):
            return False

    monkeypatch.setattr(fetch, "_open", lambda url, timeout: FakeResp())
    f = fetch.SbaFile("x.csv", BASE + "x.csv", "7a", 2000, "260930")
    size, sha, lines = fetch.download(f, tmp_path)
    assert size == len(body)
    assert lines == 3
    assert (tmp_path / "x.csv").read_bytes() == body
    assert len(sha) == 64


def test_falls_back_to_dataset_page_when_api_fails(monkeypatch):
    page = "".join(f'<a href="{u}">x</a>' for u in fixture_urls())

    def fake_get_text(url):
        if url == fetch.API_URL:
            raise fetch.FetchError("HTTP Error 404")
        return page

    monkeypatch.setattr(fetch, "get_text", fake_get_text)
    files, asof = fetch.pick_files(fetch.list_resource_urls())
    assert asof == "260930"
    assert len(files) == 4
