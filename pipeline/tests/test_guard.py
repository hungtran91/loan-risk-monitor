from pathlib import Path

from guard import FIXTURE_MAX_BYTES, MAX_BYTES, problems, tracked_files


def test_clean_repo_passes():
    files = [
        ("README.md", 2_000),
        ("data/overview.json", 40_000),
        ("pipeline/tests/fixtures/fake_7a.csv", 3_000),
    ]
    assert problems(files) == []


def test_anything_under_data_raw_fails():
    assert problems([("data/raw/notes.txt", 10)])


def test_real_sba_file_name_fails_anywhere():
    for path in [
        "FOIA_7a_FY2020_Present_asof_260930.csv",
        "data/FOIA_7a_FY2010_FY2019_asof_260930.csv",
        "docs/7a_504_foia_data_dictionary.xlsx",
    ]:
        assert problems([(path, 1_000)]), path


def test_other_loan_level_formats_fail():
    for path in ["data/loans.parquet", "data/loans.zip", "data/loans.csv.gz", "x/loans.tsv"]:
        assert problems([(path, 1_000)]), path


def test_fixture_csv_must_be_small():
    assert problems([("pipeline/tests/fixtures/fake_7a.csv", FIXTURE_MAX_BYTES + 1)])


def test_fixture_folder_allows_csv_only():
    assert problems([("pipeline/tests/fixtures/fake.xlsx", 100)])


def test_any_large_file_fails():
    assert problems([("data/vintage.json", MAX_BYTES + 1)])


def test_this_repo_passes():
    root = Path(__file__).resolve().parents[2]
    assert problems(tracked_files(root)) == []
