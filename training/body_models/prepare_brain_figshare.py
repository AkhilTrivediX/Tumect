import argparse
import random
from pathlib import Path

import h5py
import numpy as np
from PIL import Image


LABELS = {
    1: "meningioma",
    2: "glioma",
    3: "pituitary",
}


def split_name(rng):
    value = rng.random()
    if value < 0.7:
        return "train"
    if value < 0.85:
        return "val"
    return "test"


def read_mat(path):
    with h5py.File(path, "r") as file:
        group = file["cjdata"]
        image = np.array(group["image"]).T
        label = int(np.array(group["label"])[0][0])
    return image, LABELS[label]


def normalize_image(image):
    image = image.astype(np.float32)
    image = (image - image.min()) / max(image.max() - image.min(), 1e-6)
    return (image * 255).astype(np.uint8)


def main():
    parser = argparse.ArgumentParser(description="Prepare Figshare brain tumor .mat files as image folders.")
    parser.add_argument("--source", default="downloads/brain_figshare/raw")
    parser.add_argument("--output", default="data/brain_mri")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    source = Path(args.source)
    output = Path(args.output)
    rng = random.Random(args.seed)
    counts = {label: 0 for label in LABELS.values()}

    mat_files = sorted(source.rglob("*.mat"))
    if not mat_files:
        raise FileNotFoundError(f"No .mat files found under {source}")

    for index, mat_path in enumerate(mat_files):
        image, label = read_mat(mat_path)
        split = split_name(rng)
        target = output / split / label / f"{label}_{index:05d}.png"
        target.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(normalize_image(image)).convert("RGB").save(target)
        counts[label] += 1

    print(counts)
    print("note=no_tumor class is not included in the Figshare 1512427 dataset")


if __name__ == "__main__":
    main()
