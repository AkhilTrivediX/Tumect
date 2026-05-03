# Tumect Progress Log

## Phase 1: Topic Selection and Problem Study
- Selected tumor detection from medical scan images as the final year project topic.
- Studied the need for early tumor detection and the role of computer-aided diagnosis.
- Decided to build a web-based prototype so the system can be demonstrated on laptop and mobile.

## Phase 2: Dataset and Model Planning
- Chose brain MRI classification as the first complete model target because public datasets are available.
- Planned four output classes: glioma, meningioma, pituitary tumor, and no tumor.
- Kept liver and other scan categories in the app architecture as future expandable modules.

## Phase 3: Web Application Development
- Created a Next.js application with dashboard, scan upload, result output, history, model metrics, and methodology pages.
- Added responsive layout, theme toggling, and PWA configuration.
- Added local browser history so scan results can be saved during demonstration.

## Phase 4: Prototype AI Integration
- Implemented a local prototype inference layer for end-to-end scan upload demonstration.
- Prepared the app result format so a trained TensorFlow.js or ONNX model can replace the prototype logic later.
- Added confidence score, risk level, explanation, and recommended next steps.

## Phase 5: Testing and Documentation Preparation
- Prepared report notes, model experiment notes, and screenshot folders.
- Planned functional testing for upload, result generation, history, mobile responsiveness, and PWA installation.
- Planned model testing using accuracy, precision, recall, F1-score, and confusion matrix.
