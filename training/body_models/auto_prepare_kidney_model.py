import subprocess
import sys
import time
from pathlib import Path


CHECK_INTERVAL_SECONDS = 180
MAX_WAIT_HOURS = 24
MIN_CASES_TO_START = 50


def run(command):
    print("run=" + " ".join(command), flush=True)
    return subprocess.run(command, check=False).returncode


def downloaded_cases(root):
    return sorted(path for path in Path(root).glob("case_*") if (path / "imaging.nii.gz").exists())


def split_ready(path):
    root = Path(path)
    return all((root / split).exists() for split in ["train", "val", "test"])


def main():
    deadline = time.time() + MAX_WAIT_HOURS * 60 * 60
    prepared = split_ready("data/kidney_ct")

    while time.time() < deadline:
        cases = downloaded_cases("downloads/kits19/data")
        print(f"downloaded_cases={len(cases)}", flush=True)

        if not prepared and len(cases) >= MIN_CASES_TO_START:
            code = run(
                [
                    sys.executable,
                    "prepare_kits19_kidney.py",
                    "--kits-root",
                    "downloads/kits19/data",
                    "--output",
                    "data/kidney_ct",
                    "--max-negative-per-case",
                    "20",
                ]
            )
            prepared = code == 0 and split_ready("data/kidney_ct")

        if prepared:
            run([sys.executable, "train_classifier.py", "--config", "configs/kidney_ct.json"])
            return

        print("waiting_for_kidney_cases", flush=True)
        time.sleep(CHECK_INTERVAL_SECONDS)


if __name__ == "__main__":
    main()
