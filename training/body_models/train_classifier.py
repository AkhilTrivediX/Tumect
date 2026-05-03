import argparse
import json
import time
from pathlib import Path

import torch
from sklearn.metrics import classification_report, confusion_matrix
from torch import nn
from torch.utils.data import DataLoader, WeightedRandomSampler
from torchvision import datasets, models, transforms
from tqdm import tqdm


def load_config(path):
    with Path(path).open("r", encoding="utf-8") as file:
        return json.load(file)


def parse_args():
    parser = argparse.ArgumentParser(description="Train one Tumect body-part image classifier.")
    parser.add_argument("--config", required=True)
    parser.add_argument("--epochs", type=int)
    parser.add_argument("--batch-size", type=int)
    parser.add_argument("--model")
    return parser.parse_args()


def build_transforms(image_size):
    normalize = transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    return (
        transforms.Compose(
            [
                transforms.Resize((image_size, image_size)),
                transforms.RandomRotation(10),
                transforms.RandomResizedCrop(image_size, scale=(0.9, 1.0)),
                transforms.ColorJitter(brightness=0.1, contrast=0.1),
                transforms.ToTensor(),
                normalize,
            ]
        ),
        transforms.Compose(
            [
                transforms.Resize((image_size, image_size)),
                transforms.ToTensor(),
                normalize,
            ]
        ),
    )


def build_model(model_name, num_classes):
    if model_name == "efficientnet_b0":
        model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.DEFAULT)
        model.classifier[-1] = nn.Linear(model.classifier[-1].in_features, num_classes)
        return model
    if model_name == "resnet18":
        model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
        model.fc = nn.Linear(model.fc.in_features, num_classes)
        return model

    model = models.mobilenet_v3_small(weights=models.MobileNet_V3_Small_Weights.DEFAULT)
    model.classifier[-1] = nn.Linear(model.classifier[-1].in_features, num_classes)
    return model


def build_class_weights(dataset, device):
    counts = torch.bincount(torch.tensor(dataset.targets), minlength=len(dataset.classes)).float()
    weights = counts.sum() / torch.clamp(counts, min=1)
    weights = weights / weights.mean()
    return weights.to(device)


def build_weighted_sampler(dataset):
    counts = torch.bincount(torch.tensor(dataset.targets), minlength=len(dataset.classes)).float()
    class_weights = 1.0 / torch.clamp(counts, min=1)
    sample_weights = class_weights[torch.tensor(dataset.targets)]
    return WeightedRandomSampler(sample_weights, num_samples=len(sample_weights), replacement=True)


def run_epoch(model, loader, criterion, optimizer, scaler, device, training):
    model.train(training)
    total_loss = 0.0
    total_correct = 0
    total_seen = 0

    for images, labels in tqdm(loader, leave=False, desc="train" if training else "eval"):
        images = images.to(device, non_blocking=True)
        labels = labels.to(device, non_blocking=True)

        if training:
            optimizer.zero_grad(set_to_none=True)

        with torch.set_grad_enabled(training):
            with torch.autocast(device_type=device.type, enabled=device.type == "cuda"):
                logits = model(images)
                loss = criterion(logits, labels)

            if training:
                scaler.scale(loss).backward()
                scaler.step(optimizer)
                scaler.update()

        total_loss += loss.item() * images.size(0)
        total_correct += (logits.argmax(dim=1) == labels).sum().item()
        total_seen += labels.size(0)

    return {
        "loss": total_loss / max(total_seen, 1),
        "accuracy": total_correct / max(total_seen, 1),
    }


def collect_predictions(model, loader, device):
    model.eval()
    y_true = []
    y_pred = []

    with torch.no_grad():
        for images, labels in tqdm(loader, leave=False, desc="test"):
            logits = model(images.to(device, non_blocking=True))
            y_true.extend(labels.tolist())
            y_pred.extend(logits.argmax(dim=1).cpu().tolist())

    return y_true, y_pred


def save_checkpoint(path, model, config, class_to_idx, metrics):
    torch.save(
        {
            "model_state": model.state_dict(),
            "config": config,
            "class_to_idx": class_to_idx,
            "model_name": config["model"],
            "image_size": config["image_size"],
            "metrics": metrics,
        },
        path,
    )


def main():
    args = parse_args()
    config = load_config(args.config)
    if args.epochs:
        config["epochs"] = args.epochs
    if args.batch_size:
        config["batch_size"] = args.batch_size
    if args.model:
        config["model"] = args.model

    data_dir = Path(config["data_dir"])
    output_dir = Path(config["output_dir"])
    output_dir.mkdir(parents=True, exist_ok=True)

    train_tfms, eval_tfms = build_transforms(config["image_size"])
    train_ds = datasets.ImageFolder(data_dir / "train", transform=train_tfms)
    val_ds = datasets.ImageFolder(data_dir / "val", transform=eval_tfms)
    test_ds = datasets.ImageFolder(data_dir / "test", transform=eval_tfms)

    expected_classes = sorted(config.get("classes", []))
    found_classes = sorted(train_ds.classes)
    if expected_classes and expected_classes != found_classes:
        raise ValueError(f"Expected classes {expected_classes}, found {found_classes}")

    weighted_sampler = build_weighted_sampler(train_ds) if config.get("weighted_sampler", False) else None
    loaders = {
        "train": DataLoader(
            train_ds,
            batch_size=config["batch_size"],
            shuffle=weighted_sampler is None,
            sampler=weighted_sampler,
            num_workers=config["num_workers"],
            pin_memory=True,
        ),
        "val": DataLoader(
            val_ds,
            batch_size=config["batch_size"],
            shuffle=False,
            num_workers=config["num_workers"],
            pin_memory=True,
        ),
        "test": DataLoader(
            test_ds,
            batch_size=config["batch_size"],
            shuffle=False,
            num_workers=config["num_workers"],
            pin_memory=True,
        ),
    }

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    torch.backends.cudnn.benchmark = device.type == "cuda"

    model = build_model(config["model"], len(train_ds.classes)).to(device)
    class_weights = build_class_weights(train_ds, device) if config.get("class_weights", False) else None
    criterion = nn.CrossEntropyLoss(
        weight=class_weights,
        label_smoothing=config.get("label_smoothing", 0.0),
    )
    optimizer = torch.optim.AdamW(
        model.parameters(),
        lr=config["learning_rate"],
        weight_decay=config["weight_decay"],
    )
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=config["epochs"])
    scaler = torch.amp.GradScaler("cuda", enabled=device.type == "cuda")

    best_acc = 0.0
    best_epoch = 0
    history = []
    started = time.time()

    with (output_dir / "class_to_idx.json").open("w", encoding="utf-8") as file:
        json.dump(train_ds.class_to_idx, file, indent=2)

    for epoch in range(1, config["epochs"] + 1):
        train_metrics = run_epoch(model, loaders["train"], criterion, optimizer, scaler, device, True)
        val_metrics = run_epoch(model, loaders["val"], criterion, optimizer, scaler, device, False)
        scheduler.step()
        row = {"epoch": epoch, "train": train_metrics, "val": val_metrics}
        history.append(row)

        print(
            f"{config['name']} epoch={epoch:03d} "
            f"train_acc={train_metrics['accuracy']:.4f} "
            f"val_acc={val_metrics['accuracy']:.4f}"
        )

        save_checkpoint(output_dir / "last.pt", model, config, train_ds.class_to_idx, row)
        if val_metrics["accuracy"] > best_acc:
            best_acc = val_metrics["accuracy"]
            best_epoch = epoch
            save_checkpoint(output_dir / "best.pt", model, config, train_ds.class_to_idx, row)

    checkpoint = torch.load(output_dir / "best.pt", map_location=device)
    model.load_state_dict(checkpoint["model_state"])
    y_true, y_pred = collect_predictions(model, loaders["test"], device)

    idx_to_class = {idx: label for label, idx in train_ds.class_to_idx.items()}
    class_names = [idx_to_class[index] for index in range(len(idx_to_class))]
    report = classification_report(
        y_true,
        y_pred,
        target_names=class_names,
        output_dict=True,
        zero_division=0,
    )

    metrics = {
        "name": config["name"],
        "task": config["task"],
        "device": str(device),
        "classes": class_names,
        "best_validation_accuracy": best_acc,
        "best_epoch": best_epoch,
        "elapsed_minutes": (time.time() - started) / 60,
        "history": history,
        "test_report": report,
        "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
    }

    with (output_dir / "metrics.json").open("w", encoding="utf-8") as file:
        json.dump(metrics, file, indent=2)

    print(json.dumps({"model": config["name"], "test_accuracy": report["accuracy"]}, indent=2))


if __name__ == "__main__":
    main()
