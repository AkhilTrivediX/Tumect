import argparse
import random
from pathlib import Path

import nibabel as nib
import numpy as np
from PIL import Image


def normalize_slice(slice_data):
    low, high = np.percentile(slice_data, [1, 99])
    clipped = np.clip(slice_data, low, high)
    scaled = (clipped - clipped.min()) / max(clipped.max() - clipped.min(), 1e-6)
    return (scaled * 255).astype(np.uint8)


def save_slice(image_slice, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(normalize_slice(image_slice)).convert("RGB").save(target)


def case_split(case_name, rng, train_ratio, val_ratio):
    value = rng.random()
    if value < train_ratio:
        return "train"
    if value < train_ratio + val_ratio:
        return "val"
    return "test"


def parse_args():
    parser = argparse.ArgumentParser(description="Convert KiTS19 3D kidney CT volumes into 2D tumor/no_tumor slices.")
    parser.add_argument("--kits-root", required=True, help="Root folder containing case_XXXXX directories.")
    parser.add_argument("--output", required=True)
    parser.add_argument("--max-negative-per-case", type=int, default=18)
    parser.add_argument("--train", type=float, default=0.7)
    parser.add_argument("--val", type=float, default=0.15)
    parser.add_argument("--seed", type=int, default=42)
    return parser.parse_args()


def main():
    args = parse_args()
    rng = random.Random(args.seed)
    kits_root = Path(args.kits_root)
    output = Path(args.output)
    case_dirs = sorted(path for path in kits_root.glob("case_*") if path.is_dir())

    total_positive = 0
    total_negative = 0
    processed_cases = 0

    for case_dir in case_dirs:
        image_path = case_dir / "imaging.nii.gz"
        mask_path = case_dir / "segmentation.nii.gz"
        if not image_path.exists() or not mask_path.exists():
            continue

        split = case_split(case_dir.name, rng, args.train, args.val)
        image = nib.load(str(image_path)).get_fdata()
        mask = nib.load(str(mask_path)).get_fdata()
        if image.shape != mask.shape:
            print(f"shape_mismatch={case_dir.name}")
            continue

        negative_saved = 0
        processed_cases += 1

        for slice_index in range(image.shape[2]):
            image_slice = image[:, :, slice_index]
            mask_slice = mask[:, :, slice_index]
            has_tumor = np.isin(mask_slice, [2]).any()

            if has_tumor:
                label = "tumor"
                total_positive += 1
            else:
                kidney_pixels = np.isin(mask_slice, [1]).sum()
                if kidney_pixels < 64:
                    continue
                if negative_saved >= args.max_negative_per_case or rng.random() > 0.4:
                    continue
                label = "no_tumor"
                negative_saved += 1
                total_negative += 1

            target = output / split / label / f"{case_dir.name}_{slice_index:04d}.png"
            save_slice(image_slice, target)

    print(
        f"processed_cases={processed_cases} positive={total_positive} negative={total_negative}",
        flush=True,
    )


if __name__ == "__main__":
    main()
