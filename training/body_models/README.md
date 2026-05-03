# Tumect Multi-Body-Part Training

This folder prepares Tumect training beyond brain MRI. The correct project direction is a shared pipeline with separate body-part models:

- Brain MRI: `glioma`, `meningioma`, `pituitary`, `no_tumor`
- Liver CT/MRI: `tumor`, `no_tumor` or segmentation-derived slice labels
- Lung/Chest CT/X-ray: `nodule_or_tumor`, `no_tumor` or segmentation-derived slice labels
- Kidney CT: `tumor`, `cyst`, `no_tumor` where dataset labels allow it
- Bone X-ray: `normal`, `benign_tumor`, `malignant_tumor`

## Why separate models?

Medical scans are not visually or clinically the same across organs. A brain MRI classifier will not learn useful liver CT or bone X-ray features. Tumect should therefore route uploads by selected body part and run the matching model.

## Recommended Training Order

1. Brain MRI classification
2. Bone X-ray tumor classification
3. Liver CT tumor slice classification from segmentation masks
4. Kidney CT tumor/cyst slice classification from segmentation masks
5. Lung CT nodule/tumor slice classification

This lets the report show real progress instead of claiming a single model can diagnose everything.

## Expected Folder Layout

Each model uses this structure:

```text
data/<body_part>/
  train/
    class_a/
    class_b/
  val/
    class_a/
    class_b/
  test/
    class_a/
    class_b/
```

Examples:

```text
data/brain_mri/train/glioma
data/liver_ct/train/tumor
data/bone_xray/train/malignant_tumor
```

## Install

```powershell
cd training\body_models
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Train Examples

```powershell
python train_classifier.py --config configs\brain_mri.json
python train_classifier.py --config configs\bone_xray.json
python train_classifier.py --config configs\liver_ct.json
python train_classifier.py --config configs\kidney_ct.json
python train_classifier.py --config configs\lung_ct.json
```

## Export Example

```powershell
python export_onnx.py --checkpoint artifacts\brain_mri\best.pt --output artifacts\brain_mri\tumect-brain-mri.onnx
```

## Dataset Sources To Use

- Brain MRI classification: Figshare/Kaggle brain tumor datasets.
- Liver tumors: LiTS / Medical Segmentation Decathlon liver task.
- Lung tumors/nodules: LIDC-IDRI from The Cancer Imaging Archive or MSD lung task.
- Kidney tumors: KiTS23 / KiTS19.
- Bone tumors: BTXRD bone tumor X-ray dataset.

## Time Estimate On RTX 5060 Ti 16 GB

For 2D image classifiers at 224 x 224:

- Small dataset, 3k-5k images: 5-15 minutes per model.
- Medium dataset, 7k-15k images: 10-35 minutes per model.
- Segmentation datasets converted to many 2D slices: 20-90 minutes per model depending on slice count.
- Training all practical models: roughly 2-5 hours after datasets are prepared.

Dataset preparation can take longer than training because medical data often comes as DICOM or NIfTI volumes.
