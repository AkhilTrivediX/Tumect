import subprocess
import sys
import time
from pathlib import Path


CHECK_INTERVAL_SECONDS = 120
MAX_WAIT_HOURS = 24


def run(command):
    print("run=" + " ".join(command), flush=True)
    return subprocess.run(command, check=False).returncode


def liver_ready():
    root = Path("downloads/msd_liver/raw/Task03_Liver")
    return (root / "imagesTr").exists() and (root / "labelsTr").exists()


def lung_ready():
    root = Path("downloads/msd_lung/raw/Task06_Lung")
    return (root / "imagesTr").exists() and (root / "labelsTr").exists()


def split_ready(path):
    root = Path(path)
    return all((root / split).exists() for split in ["train", "val", "test"])


def main():
    deadline = time.time() + MAX_WAIT_HOURS * 60 * 60
    liver_prepared = split_ready("data/liver_ct")
    lung_prepared = split_ready("data/lung_ct")

    while time.time() < deadline:
        if not liver_prepared and liver_ready():
            code = run(
                [
                    sys.executable,
                    "segmentation_slices_to_classification.py",
                    "--images",
                    "downloads/msd_liver/raw/Task03_Liver/imagesTr",
                    "--masks",
                    "downloads/msd_liver/raw/Task03_Liver/labelsTr",
                    "--output",
                    "data/liver_ct",
                    "--positive-class",
                    "tumor",
                    "--negative-class",
                    "no_tumor",
                    "--mask-positive-values",
                    "2",
                    "--max-negative-per-volume",
                    "16",
                ]
            )
            liver_prepared = code == 0 and split_ready("data/liver_ct")

        if not lung_prepared and lung_ready():
            code = run(
                [
                    sys.executable,
                    "segmentation_slices_to_classification.py",
                    "--images",
                    "downloads/msd_lung/raw/Task06_Lung/imagesTr",
                    "--masks",
                    "downloads/msd_lung/raw/Task06_Lung/labelsTr",
                    "--output",
                    "data/lung_ct",
                    "--positive-class",
                    "nodule_or_tumor",
                    "--negative-class",
                    "no_tumor",
                    "--mask-positive-values",
                    "1",
                    "--max-negative-per-volume",
                    "18",
                ]
            )
            lung_prepared = code == 0 and split_ready("data/lung_ct")

        if liver_prepared:
            run([sys.executable, "train_classifier.py", "--config", "configs/liver_ct.json"])
            liver_prepared = False

        if lung_prepared:
            run([sys.executable, "train_classifier.py", "--config", "configs/lung_ct.json"])
            lung_prepared = False

        print("waiting_for_ct_data", flush=True)
        time.sleep(CHECK_INTERVAL_SECONDS)


if __name__ == "__main__":
    main()
