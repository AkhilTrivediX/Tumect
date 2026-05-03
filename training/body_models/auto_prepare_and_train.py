import subprocess
import sys
import time
from pathlib import Path


CHECK_INTERVAL_SECONDS = 60
MAX_WAIT_HOURS = 12


def run(command):
    print("run=" + " ".join(command), flush=True)
    return subprocess.run(command, check=False).returncode


def has_files(path, pattern):
    return Path(path).exists() and any(Path(path).rglob(pattern))


def split_ready(path):
    root = Path(path)
    return all((root / split).exists() for split in ["train", "val", "test"])


def main():
    deadline = time.time() + MAX_WAIT_HOURS * 60 * 60
    brain_prepared = split_ready("data/brain_mri")
    bone_prepared = split_ready("data/bone_xray")

    while time.time() < deadline:
        if not brain_prepared and has_files("downloads/brain_figshare/raw", "*.mat"):
            code = run(
                [
                    sys.executable,
                    "prepare_brain_figshare.py",
                    "--source",
                    "downloads/brain_figshare/raw",
                    "--output",
                    "data/brain_mri",
                ]
            )
            brain_prepared = code == 0 and split_ready("data/brain_mri")

        if not bone_prepared and has_files("downloads/btxrd/raw", "dataset.csv"):
            code = run(
                [
                    sys.executable,
                    "prepare_btxrd.py",
                    "--source",
                    "downloads/btxrd/raw",
                    "--output",
                    "data/bone_xray",
                ]
            )
            bone_prepared = code == 0 and split_ready("data/bone_xray")

        if brain_prepared or bone_prepared:
            run([sys.executable, "run_all_ready.py"])

        if brain_prepared and bone_prepared:
            break

        print("waiting_for_downloads", flush=True)
        time.sleep(CHECK_INTERVAL_SECONDS)

    run([sys.executable, "run_all_ready.py"])


if __name__ == "__main__":
    main()
