# Tumect

Tumect is a final year project web application for AI-assisted tumor scan review. The app lets a user choose a scan area, upload a medical image, run a trained browser model, read a structured result card, save the result locally, and export a short report for later review.

This repository is the clean GitHub version of the project. It includes the Next.js app, trained ONNX models used by the browser, small testing samples, and the training scripts/configuration. Raw datasets and large training checkpoints are not included.

> Tumect is an educational decision-support prototype. It is not a medical device and must not be used as a replacement for review by a qualified doctor or radiologist.

## Preview

| Home | Scan workspace |
| --- | --- |
| ![Tumect home screen](docs/screenshots/home.png) | ![Tumect scan workspace](docs/screenshots/scan-workspace-light.png) |

| History | About |
| --- | --- |
| ![Saved result history](docs/screenshots/history-light.png) | ![About page](docs/screenshots/about-light.png) |

## Main Features

- User-focused scan review interface built with Next.js App Router and TypeScript.
- Body-area selection for brain, liver, lung/chest, kidney, and bone scans.
- Browser-side ONNX Runtime inference, so the demo can work without a separate model server.
- Result cards with predicted finding, confidence, risk level, explanation, and next steps.
- Saved scan history using browser local storage.
- Notes, starred results, filtering, and report export.
- Light/dark theme support.
- English/Hindi language toggle.
- PWA manifest and service worker for an installable app-style experience.
- Dedicated training workspace for reproducing model preparation and export.

## Models Included

The app loads the following ONNX models from `public/models`.

| Area | Modality used for project | Output classes |
| --- | --- | --- |
| Brain | MRI | glioma, meningioma, pituitary tumor |
| Liver | CT slices | tumor, no tumor |
| Lung | CT slices | nodule/tumor pattern, no clear mass |
| Kidney | CT slices | tumor, no tumor |
| Bone | X-ray | benign tumor, malignant tumor, normal |

The CT models are slice-level project models. They are useful for demonstrating the engineering pipeline, but they do not replace full volumetric medical review.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- ONNX Runtime Web
- jsPDF
- lucide-react
- next-themes

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

Run linting:

```bash
npm run lint
```

## Testing the App

Small sample images are included in `test-files/`.

Suggested quick test:

1. Open the app.
2. Go to **New Scan**.
3. Select a body area.
4. Upload a matching sample from `test-files/`, or use the built-in example button.
5. Run the analysis.
6. Save the result and check it on the **History** page.
7. Export the saved result report.

## Project Structure

```text
src/
  app/                 Next.js routes and page layouts
  components/          UI components and scan/history screens
  lib/                 inference, local storage, i18n, report export

public/
  models/              ONNX models loaded by the browser
  examples/            built-in sample images
  ort/                 ONNX Runtime Web wasm files
  images/              app images and wellness collage assets

training/body_models/
  configs/             model training configuration files
  artifacts/           lightweight metrics and status JSON files
  *.py                 dataset preparation, training, prediction, export scripts

test-files/
  sample scans for manually checking each model path

docs/
  progress and report notes used during final-year documentation
```

## Training Notes

The training workspace is in `training/body_models`.

Install Python requirements:

```bash
cd training/body_models
python -m pip install -r requirements.txt
```

The scripts are arranged around this flow:

1. Download or place the dataset.
2. Convert/prepare images into train, validation, and test folders.
3. Train the classifier with the matching config file.
4. Export the best model to ONNX.
5. Copy the ONNX model and metadata to `public/models`.

The public datasets used during development included brain MRI tumor data, Medical Segmentation Decathlon liver/lung data, KiTS kidney CT data, and bone X-ray tumor data. Raw dataset files are intentionally excluded from this repository because of size and redistribution concerns.

## Important Limitations

- Tumect accepts exported image files such as PNG/JPG/WebP/BMP, not full DICOM studies.
- CT models work on selected slices, not complete 3D scan volumes.
- The browser result is a project-level AI signal, not a diagnosis.
- Medical decisions require clinical history, full imaging review, and expert confirmation.

## Status

The current version is ready for project demonstration and GitHub upload. It contains the working web app, browser models, test samples, and supporting training/documentation files.
