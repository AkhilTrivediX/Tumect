import argparse
from pathlib import Path

import nibabel as nib
import numpy as np
from PIL import Image


def normalize_slice(slice_data):
    low, high = np.percentile(slice_data, [1, 99])
    clipped = np.clip(slice_data, low, high)
    scaled = (clipped - clipped.min()) / max(clipped.max() - clipped.min(), 1e-6)
    return (scaled * 255).astype(np.uint8)


def pad_to_square(image_slice):
    height, width = image_slice.shape
    size = max(height, width)
    canvas = np.zeros((size, size), dtype=image_slice.dtype)
    y_offset = (size - height) // 2
    x_offset = (size - width) // 2
    canvas[y_offset : y_offset + height, x_offset : x_offset + width] = image_slice
    return canvas


def save_slice(image_slice, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(normalize_slice(pad_to_square(image_slice))).convert("RGB").save(target)


def split_name(case_index):
    bucket = case_index % 10
    if bucket < 7:
        return "train"
    if bucket == 7:
        return "val"
    return "test"


def expand_bbox(y_min, y_max, x_min, x_max, height, width, margin):
    y_min = max(0, y_min - margin)
    y_max = min(height, y_max + margin)
    x_min = max(0, x_min - margin)
    x_max = min(width, x_max + margin)
    return y_min, y_max, x_min, x_max


def bbox_from_mask(mask_slice, margin, fallback_bbox):
    coords = np.argwhere(mask_slice > 0)
    if coords.size == 0:
      return fallback_bbox

    y_min, x_min = coords.min(axis=0)
    y_max, x_max = coords.max(axis=0) + 1
    return expand_bbox(y_min, y_max, x_min, x_max, mask_slice.shape[0], mask_slice.shape[1], margin)


def parse_args():
    parser = argparse.ArgumentParser(description="Prepare an ROI-cropped KiTS19 kidney tumor dataset.")
    parser.add_argument("--kits-root", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--margin", type=int, default=18)
    parser.add_argument("--min-kidney-pixels", type=int, default=256)
    parser.add_argument("--min-tumor-pixels", type=int, default=24)
    parser.add_argument("--max-negative-per-case", type=int, default=14)
    return parser.parse_args()


def main():
    args = parse_args()
    kits_root = Path(args.kits_root)
    output = Path(args.output)
    case_dirs = sorted(path for path in kits_root.glob("case_*") if path.is_dir())

    processed_cases = 0
    total_positive = 0
    total_negative = 0

    for case_dir in case_dirs:
        image_path = case_dir / "imaging.nii.gz"
        mask_path = case_dir / "segmentation.nii.gz"
        if not image_path.exists() or not mask_path.exists():
            continue

        case_index = int(case_dir.name.split("_")[1])
        split = split_name(case_index)
        image = nib.load(str(image_path)).get_fdata()
        mask = nib.load(str(mask_path)).get_fdata()
        if image.shape != mask.shape:
            print(f"shape_mismatch={case_dir.name}", flush=True)
            continue

        case_mask = mask > 0
        case_coords = np.argwhere(case_mask)
        if case_coords.size == 0:
            continue

        y_min, x_min, z_min = case_coords.min(axis=0)
        y_max, x_max, z_max = case_coords.max(axis=0) + 1
        fallback_bbox = expand_bbox(
            y_min,
            y_max,
            x_min,
            x_max,
            image.shape[0],
            image.shape[1],
            args.margin,
        )

        negative_candidates = []
        processed_cases += 1

        for slice_index in range(image.shape[2]):
            image_slice = image[:, :, slice_index]
            mask_slice = mask[:, :, slice_index]
            kidney_pixels = int(np.isin(mask_slice, [1, 2]).sum())
            tumor_pixels = int((mask_slice == 2).sum())

            if tumor_pixels >= args.min_tumor_pixels:
                bbox = bbox_from_mask(mask_slice > 0, args.margin, fallback_bbox)
                cropped = image_slice[bbox[0] : bbox[1], bbox[2] : bbox[3]]
                target = output / split / "tumor" / f"{case_dir.name}_{slice_index:04d}.png"
                save_slice(cropped, target)
                total_positive += 1
                continue

            if kidney_pixels >= args.min_kidney_pixels:
                negative_candidates.append((kidney_pixels, slice_index))

        negative_candidates.sort(reverse=True)
        selected_negatives = negative_candidates[: args.max_negative_per_case]
        for _, slice_index in selected_negatives:
            image_slice = image[:, :, slice_index]
            mask_slice = mask[:, :, slice_index]
            bbox = bbox_from_mask(mask_slice > 0, args.margin, fallback_bbox)
            cropped = image_slice[bbox[0] : bbox[1], bbox[2] : bbox[3]]
            target = output / split / "no_tumor" / f"{case_dir.name}_{slice_index:04d}.png"
            save_slice(cropped, target)
            total_negative += 1

    print(
        f"processed_cases={processed_cases} positive={total_positive} negative={total_negative}",
        flush=True,
    )


if __name__ == "__main__":
    main()
