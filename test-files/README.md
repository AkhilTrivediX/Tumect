# Tumect Test Files

This folder contains ready-to-use sample images for manual testing in the web app.

## Available now

- `brain-mri/`
  - `glioma/`
  - `meningioma/`
  - `pituitary/`
- `liver-ct/`
  - `tumor/`
  - `no-tumor/`
- `lung-ct/`
  - `nodule-or-tumor/`
  - `no-tumor/`
- `kidney-ct/`
  - `tumor/`
  - `no-tumor/`
- `bone-xray/`
  - `normal/`
  - `benign-tumor/`
  - `malignant-tumor/`

## Current app behavior

- Brain MRI uses the real ONNX model connected in the browser.
- Liver CT uses the real ONNX model connected in the browser.
- Lung CT uses the real ONNX model connected in the browser.
- Kidney CT uses the improved real ONNX model connected in the browser.
- Bone X-ray uses the real ONNX model connected in the browser.

## Important note

The current trained brain model has 3 classes:

- glioma
- meningioma
- pituitary tumor

It does not include a `no_tumor` class yet.
