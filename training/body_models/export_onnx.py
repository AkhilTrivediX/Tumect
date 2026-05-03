import argparse
from pathlib import Path

import torch
from torch import nn
from torchvision import models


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
    parser = argparse.ArgumentParser(description="Export a Tumect body classifier to ONNX.")
    parser.add_argument("--checkpoint", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    checkpoint = torch.load(args.checkpoint, map_location="cpu")
    class_to_idx = checkpoint["class_to_idx"]
    image_size = checkpoint.get("image_size", 224)
    model_name = checkpoint.get("model_name", "mobilenet_v3_small")
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)

    model = build_model(model_name, len(class_to_idx))
    model.load_state_dict(checkpoint["model_state"])
    model.eval()

    torch.onnx.export(
        model,
        torch.randn(1, 3, image_size, image_size),
        output,
        input_names=["image"],
        output_names=["logits"],
        dynamic_axes={"image": {0: "batch"}, "logits": {0: "batch"}},
        opset_version=17,
        external_data=False,
        dynamo=False,
    )

    print(f"exported={output}")


if __name__ == "__main__":
    main()
