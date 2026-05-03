import argparse
import json
import urllib.request
import zipfile
from pathlib import Path


DATASETS = {
    "brain_figshare": {
        "article": "1512427",
        "version": "8",
        "target": Path("downloads/brain_figshare"),
    },
    "btxrd": {
        "article": "27865398",
        "version": "1",
        "target": Path("downloads/btxrd"),
    },
}


def read_json(url):
    with urllib.request.urlopen(url) as response:
        return json.loads(response.read().decode("utf-8"))


def download_file(url, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists() and target.stat().st_size > 0:
        print(f"exists={target}")
        return

    print(f"download={target.name}")
    with urllib.request.urlopen(url) as response, target.open("wb") as file:
        total = int(response.headers.get("content-length", 0))
        done = 0
        while True:
            chunk = response.read(1024 * 1024)
            if not chunk:
                break
            file.write(chunk)
            done += len(chunk)
            if total:
                print(f"{target.name}: {done / total:.1%}", end="\r")
    print()


def extract_zip(path, target_dir):
    marker = target_dir / f".extracted_{path.stem}"
    if marker.exists():
        return
    print(f"extract={path.name}")
    target_dir.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(path) as archive:
        archive.extractall(target_dir)
    marker.write_text("ok", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="Download open Figshare datasets used by Tumect.")
    parser.add_argument("dataset", choices=sorted(DATASETS))
    parser.add_argument("--extract", action="store_true")
    args = parser.parse_args()

    config = DATASETS[args.dataset]
    api_url = f"https://api.figshare.com/v2/articles/{config['article']}/versions/{config['version']}"
    details = read_json(api_url)
    target = config["target"]
    target.mkdir(parents=True, exist_ok=True)

    (target / "figshare_article.json").write_text(json.dumps(details, indent=2), encoding="utf-8")
    for item in details["files"]:
        file_path = target / item["name"]
        download_file(item["download_url"], file_path)
        if args.extract and file_path.suffix.lower() == ".zip":
            extract_zip(file_path, target / "raw")


if __name__ == "__main__":
    main()
