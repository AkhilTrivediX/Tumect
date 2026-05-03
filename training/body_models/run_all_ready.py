import json
import subprocess
import sys
import time
from pathlib import Path


CONFIG_DIR = Path("configs")
STATUS_PATH = Path("artifacts/training_status.json")


def load_config(path):
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def dataset_ready(data_dir):
    data_dir = Path(data_dir)
    required = [data_dir / "train", data_dir / "val", data_dir / "test"]
    if not all(path.exists() for path in required):
        return False, "missing train/val/test folders"

    counts = {}
    for split in required:
        class_dirs = [path for path in split.iterdir() if path.is_dir()]
        image_count = sum(
            1
            for class_dir in class_dirs
            for file in class_dir.iterdir()
            if file.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
        )
        counts[split.name] = image_count

    if any(count == 0 for count in counts.values()):
        return False, f"empty split counts: {counts}"

    return True, counts


def checkpoint_done(output_dir):
    return (Path(output_dir) / "best.pt").exists() and (Path(output_dir) / "metrics.json").exists()


def write_status(rows):
    STATUS_PATH.parent.mkdir(parents=True, exist_ok=True)
    with STATUS_PATH.open("w", encoding="utf-8") as file:
        json.dump({"updated_at": time.strftime("%Y-%m-%d %H:%M:%S"), "models": rows}, file, indent=2)


def main():
    rows = []
    for config_path in sorted(CONFIG_DIR.glob("*.json")):
        config = load_config(config_path)

        ready, detail = dataset_ready(config["data_dir"])
        if not ready:
            rows.append({"model": config["name"], "status": "waiting_for_data", "detail": detail})
            continue

        if checkpoint_done(config["output_dir"]):
            rows.append({"model": config["name"], "status": "already_done", "detail": config["output_dir"]})
            continue

        rows.append({"model": config["name"], "status": "started", "config": str(config_path)})
        write_status(rows)
        command = [sys.executable, "train_classifier.py", "--config", str(config_path)]
        completed = subprocess.run(command, check=False)
        rows[-1]["status"] = "completed" if completed.returncode == 0 else "failed"
        rows[-1]["returncode"] = completed.returncode
        write_status(rows)

        if completed.returncode != 0:
            break

    write_status(rows)
    print(json.dumps(rows, indent=2))


if __name__ == "__main__":
    main()
