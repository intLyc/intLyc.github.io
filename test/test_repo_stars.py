"""The homepage and project cards must share one GitHub snapshot."""

import sys
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "bin"))

import update_github_stars as updater  # noqa: E402


class RepositorySnapshotTests(unittest.TestCase):
    def test_project_details_include_zero_stars_and_exclude_forks(self):
        repos = [
            {"name": "Platform", "stargazers_count": 8, "language": "MATLAB"},
            {"name": "Dataset", "stargazers_count": 0, "language": None},
            {"name": "Fork", "stargazers_count": 12, "fork": True},
        ]
        with (
            mock.patch.object(updater, "load_owner", return_value="example"),
            mock.patch.object(updater, "fetch_repositories", return_value=repos),
            mock.patch.object(updater, "atomic_dump_yaml") as save,
        ):
            updater.main()
        snapshot = save.call_args.args[1]
        self.assertEqual(
            snapshot["repositories"],
            {"Platform": {"stars": 8, "language": "MATLAB"}, "Dataset": {"stars": 0}},
        )
        self.assertEqual(snapshot["total_stars"], 8)

    def test_duplicate_names_do_not_inflate_the_total(self):
        repo = {"name": "Example", "stargazers_count": 10}
        with (
            mock.patch.object(updater, "load_owner", return_value="example"),
            mock.patch.object(updater, "fetch_repositories", return_value=[repo, repo]),
            mock.patch.object(updater, "atomic_dump_yaml") as save,
            self.assertRaises(updater.DataValidationError),
        ):
            updater.main()
        save.assert_not_called()
