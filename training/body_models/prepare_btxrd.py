import argparse
import csv
import random
import shutil
from pathlib import Path

from openpyxl import load_workbook


def choose_column(fieldnames, candidates):
    lowered = {field.lower().strip(): field for field in fieldnames}
    for candidate in candidates:
        for key, original in lowered.items():
            if candidate in key:
                return original
    return None


def normalize_label(value):
    text = value.strip().lower()
    if "normal" in text or text in {"0", "negative"}:
        return "normal"
    if "malignant" in text:
        return "malignant_tumor"
    if "benign" in text or "tumor" in text or "positive" in text or text == "1":
        return "benign_tumor"
    return None


def split_name(rng):
    value = rng.random()
    if value < 0.7:
        return "train"
    if value < 0.85:
        return "val"
    return "test"


def main():
    parser = argparse.ArgumentParser(description="Prepare BTXRD bone X-ray dataset as class folders.")
    parser.add_argument("--source", default="downloads/btxrd/raw")
    parser.add_argument("--output", default="data/bone_xray")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    source = Path(args.source)
    output = Path(args.output)
    csv_path = next(source.rglob("dataset.csv"), None)
    xlsx_path = next(source.rglob("dataset.xlsx"), None)
    images_dir = next((path for path in source.rglob("images") if path.is_dir()), None)

    if not (csv_path or xlsx_path) or not images_dir:
        raise FileNotFoundError("Expected dataset.csv or dataset.xlsx and images folder inside extracted BTXRD data.")

    rng = random.Random(args.seed)
    counts = {"normal": 0, "benign_tumor": 0, "malignant_tumor": 0}

    rows = []
    if csv_path:
        with csv_path.open("r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)
            rows = list(reader)
    else:
        workbook = load_workbook(xlsx_path, read_only=True, data_only=True)
        sheet = workbook[workbook.sheetnames[0]]
        values = sheet.iter_rows(values_only=True)
        headers = [str(value).strip() for value in next(values)]
        rows = [dict(zip(headers, row)) for row in values]

    if not rows:
        raise ValueError("No rows found in BTXRD metadata.")

    fields = list(rows[0].keys())
    image_col = choose_column(fields, ["image_id", "image", "file", "img"])

    for index, row in enumerate(rows):
        if {"benign", "malignant", "tumor"}.issubset(set(fields)):
            if int(row.get("malignant") or 0) == 1:
                label = "malignant_tumor"
            elif int(row.get("benign") or 0) == 1:
                label = "benign_tumor"
            elif int(row.get("tumor") or 0) == 0:
                label = "normal"
            else:
                label = None
        else:
            label_col = choose_column(fields, ["benign", "malignant", "label", "class", "diagnosis", "category"])
            if not label_col:
                raise ValueError(f"Could not infer label columns from: {fields}")
            label = normalize_label(str(row.get(label_col, "")))

        if not image_col:
            raise ValueError(f"Could not infer image column from: {fields}")

        if not label:
            continue

        image_name = str(row[image_col]).strip()
        image_path = images_dir / image_name
        if not image_path.exists():
            matches = list(images_dir.glob(f"{Path(image_name).stem}.*"))
            if not matches:
                continue
            image_path = matches[0]

        split = split_name(rng)
        target = output / split / label / f"{label}_{index:06d}{image_path.suffix.lower()}"
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(image_path, target)
        counts[label] += 1

    print(counts)

    return

    with csv_path.open("r", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)
        fields = reader.fieldnames or []
        image_col = choose_column(fields, ["image", "file", "img"])
        label_col = choose_column(fields, ["benign", "malignant", "label", "class", "diagnosis", "category"])
        if not image_col or not label_col:
            raise ValueError(f"Could not infer image/label columns from: {fields}")

        for index, row in enumerate(reader):
            label = normalize_label(row.get(label_col, ""))
            if not label:
                continue

            image_name = row[image_col].strip()
            image_path = images_dir / image_name
            if not image_path.exists():
                matches = list(images_dir.glob(f"{Path(image_name).stem}.*"))
                if not matches:
                    continue
                image_path = matches[0]

            split = split_name(rng)
            target = output / split / label / f"{label}_{index:06d}{image_path.suffix.lower()}"
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(image_path, target)
            counts[label] += 1

    print(counts)


if __name__ == "__main__":
    main()
