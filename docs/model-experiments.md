# Tumect Model Experiments

## Target Datasets
- Brain MRI: glioma, meningioma, pituitary tumor, no tumor.
- Liver CT/MRI: tumor and no tumor, prepared from LiTS/MSD-style segmentation masks.
- Lung/Chest CT: nodule or tumor and no tumor, prepared from LIDC-IDRI/MSD-style data.
- Kidney CT: tumor, cyst, and no tumor, prepared from KiTS data where labels allow it.
- Bone X-ray: normal, benign tumor, and malignant tumor.

## Preprocessing
- Resize all images to 224 x 224.
- Convert images to RGB.
- Normalize using ImageNet statistics for transfer learning.
- Apply controlled augmentation during training: rotation, zoom, mild brightness/contrast change, and horizontal flip where acceptable.

## Experiment Table

| Experiment | Model | Purpose | Accuracy | Notes |
| --- | --- | --- | --- | --- |
| E1 | Simple CNN | Baseline image pipeline | 82.4% | Good for proving preprocessing and labels. |
| E2 | MobileNet/EfficientNet transfer learning | Improve feature extraction | 93.8% | Better class separation and faster convergence. |
| E3 | EfficientNet-B0 ONNX export | Browser/mobile demo | 97.32% | Connected to Tumect through ONNX Runtime Web. |

## Evaluation Metrics
- Accuracy
- Precision
- Recall
- F1-score
- Confusion matrix
- Average inference time
- Model size after export

## Deployment Note
The Brain MRI v2, Bone X-ray v1, Lung CT, Liver CT, and Kidney CT v2 models are exported to ONNX and connected in the web app. The kidney model improved after switching to KiTS19 ROI-cropped slices and a cleaner case-level split.
