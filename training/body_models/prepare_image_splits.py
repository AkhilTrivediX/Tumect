import argparse
import random
import shutil
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description="Split class folders into train, val, and test folders.")
    parser.add_argument("--source", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--train", type=float, default=0.7)
    parser.add_argument("--val", type=float, default=0.15)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    rng = random.Random(args.seed)
    source = Path(args.source)
    output = Path(args.output)

    for class_dir in sorted(path for path in source.iterdir() if path.is_dir()):
        files = [
            file
            for file in class_dir.iterdir()
            if file.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
        ]
        rng.shuffle(files)
        train_end = int(len(files) * args.train)
        val_end = train_end + int(len(files) * args.val)
        split_map = {
            "train": files[:train_end],
            "val": files[train_end:val_end],
            "test": files[val_end:],
        }

        for split, split_files in split_map.items():
            target_dir = output / split / class_dir.name
            target_dir.mkdir(parents=True, exist_ok=True)
            for index, file in enumerate(split_files):
                shutil.copy2(file, target_dir / f"{class_dir.name}_{index:06d}{file.suffix.lower()}")

        print(f"{class_dir.name}={len(files)}")


if __name__ == "__main__":
    main()
