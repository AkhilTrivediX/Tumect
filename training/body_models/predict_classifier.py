import argparse
import json

import torch
from PIL import Image
from torch import nn
from torchvision import models, transforms


def build_model(model_name, num_classes):
    if model_name == "efficientnet_b0":
        model = models.efficientnet_b0(weights=None)
        model.classifier[-1] = nn.Linear(model.classifier[-1].in_features, num_classes)
        return model
    if model_name == "resnet18":
        model = models.resnet18(weights=None)
        model.fc = nn.Linear(model.fc.in_features, num_classes)
        return model

    model = models.mobilenet_v3_small(weights=None)
    model.classifier[-1] = nn.Linear(model.classifier[-1].in_features, num_classes)
    return model


def main():
    parser = argparse.ArgumentParser(description="Predict one image with a Tumect body model.")
    parser.add_argument("--checkpoint", required=True)
    parser.add_argument("--image", required=True)
    args = parser.parse_args()

    checkpoint = torch.load(args.checkpoint, map_location="cpu")
    class_to_idx = checkpoint["class_to_idx"]
    idx_to_class = {idx: label for label, idx in class_to_idx.items()}
    image_size = checkpoint.get("image_size", 224)
    model_name = checkpoint.get("model_name", "mobilenet_v3_small")

    model = build_model(model_name, len(class_to_idx))
    model.load_state_dict(checkpoint["model_state"])
    model.eval()

    preprocess = transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        ]
    )
    image = Image.open(args.image).convert("RGB")

    with torch.no_grad():
        scores = torch.softmax(model(preprocess(image).unsqueeze(0)), dim=1)[0]

    result = [
        {"class": idx_to_class[index], "confidence": float(scores[index])}
        for index in torch.argsort(scores, descending=True).tolist()
    ]
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
