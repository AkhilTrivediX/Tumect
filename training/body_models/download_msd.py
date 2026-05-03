import argparse
import tarfile
import urllib.request
from pathlib import Path


TASKS = {
    "liver": {
        "url": "https://msd-for-monai.s3-us-west-2.amazonaws.com/Task03_Liver.tar",
        "archive_name": "Task03_Liver.tar",
        "extract_dir": "downloads/msd_liver/raw",
    },
    "lung": {
        "url": "https://msd-for-monai.s3-us-west-2.amazonaws.com/Task06_Lung.tar",
        "archive_name": "Task06_Lung.tar",
        "extract_dir": "downloads/msd_lung/raw",
    },
}


def download(url: str, target: Path):
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists() and target.stat().st_size > 0:
        print(f"exists={target}")
        return

    with urllib.request.urlopen(url) as response, target.open("wb") as file:
        total = int(response.headers.get("content-length", 0))
        done = 0
        print(f"download={target.name}")
        while True:
            chunk = response.read(1024 * 1024 * 8)
            if not chunk:
                break
            file.write(chunk)
            done += len(chunk)
            if total:
                print(f"{target.name}: {done / total:.1%}", end="\r")
        print()


def extract(archive: Path, target_dir: Path):
    marker = target_dir / f".extracted_{archive.stem}"
    if marker.exists():
        print(f"already_extracted={archive.name}")
        return

    target_dir.mkdir(parents=True, exist_ok=True)
    print(f"extract={archive.name}")
    with tarfile.open(archive) as tar:
        tar.extractall(target_dir)
    marker.write_text("ok", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="Download and extract official MSD tasks.")
    parser.add_argument("task", choices=sorted(TASKS))
    parser.add_argument("--extract", action="store_true")
    args = parser.parse_args()

    config = TASKS[args.task]
    archive = Path(config["extract_dir"]).parent / config["archive_name"]
    extract_dir = Path(config["extract_dir"])

    download(config["url"], archive)
    if args.extract:
        extract(archive, extract_dir)


if __name__ == "__main__":
    main()
