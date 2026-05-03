import argparse
import random
from pathlib import Path

import nibabel as nib
import numpy as np
from PIL import Image


def normalize_slice(slice_data):
    low, high = np.percentile(slice_data, [1, 99])
    slice_data = np.clip(slice_data, low, high)
    slice_data = (slice_data - slice_data.min()) / max(slice_data.max() - slice_data.min(), 1e-6)
    return (slice_data * 255).astype(np.uint8)


def save_slice(image_slice, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(normalize_slice(image_slice)).convert("RGB").save(target)


def split_name(rng, train_ratio, val_ratio):
    value = rng.random()
    if value < train_ratio:
        return "train"
    if value < train_ratio + val_ratio:
        return "val"
    return "test"


def main():
    parser = argparse.ArgumentParser(
        description="Convert 3D segmentation volumes into 2D tumor/no_tumor classification slices."
    )
    parser.add_argument("--images", required=True, help="Folder containing image .nii or .nii.gz files.")
    parser.add_argument("--masks", required=True, help="Folder containing matching mask .nii or .nii.gz files.")
    parser.add_argument("--output", required=True)
    parser.add_argument("--positive-class", default="tumor")
    parser.add_argument("--negative-class", default="no_tumor")
    parser.add_argument("--mask-positive-values", default="1,2,3")
    parser.add_argument("--max-negative-per-volume", type=int, default=12)
    parser.add_argument("--train", type=float, default=0.7)
    parser.add_argument("--val", type=float, default=0.15)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    rng = random.Random(args.seed)
    images_dir = Path(args.images)
    masks_dir = Path(args.masks)
    output = Path(args.output)
    positive_values = {int(value.strip()) for value in args.mask_positive_values.split(",") if value.strip()}

    image_files = sorted(
        file
        for file in list(images_dir.glob("*.nii")) + list(images_dir.glob("*.nii.gz"))
        if not file.name.startswith("._")
    )
    total_positive = 0
    total_negative = 0

    for image_path in image_files:
        mask_path = masks_dir / image_path.name
        if not mask_path.exists():
            print(f"missing_mask={image_path.name}")
            continue

        image = nib.load(str(image_path)).get_fdata()
        mask = nib.load(str(mask_path)).get_fdata()
        if image.shape != mask.shape:
            print(f"shape_mismatch={image_path.name}")
            continue

        negative_saved = 0
        for slice_index in range(image.shape[2]):
            image_slice = image[:, :, slice_index]
            mask_slice = mask[:, :, slice_index]
            has_tumor = np.isin(mask_slice, list(positive_values)).any()

            if has_tumor:
                label = args.positive_class
                total_positive += 1
            else:
                if negative_saved >= args.max_negative_per_volume or rng.random() > 0.35:
                    continue
                label = args.negative_class
                negative_saved += 1
                total_negative += 1

            split = split_name(rng, args.train, args.val)
            target = output / split / label / f"{image_path.stem}_{slice_index:04d}.png"
            save_slice(image_slice, target)

    print(f"positive={total_positive} negative={total_negative}")


if __name__ == "__main__":
    main()
