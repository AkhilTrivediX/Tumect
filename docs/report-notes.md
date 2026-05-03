# Tumect Report Notes

## Chapter 1: Introduction
Tumect is an AI-assisted tumor detection web application. The project focuses on helping users upload medical scan images and receive a preliminary classification result. The system is designed as an educational decision-support prototype and does not replace expert diagnosis.

## Chapter 2: Literature Review
Existing medical image analysis systems commonly use CNNs, transfer learning, and segmentation models for tumor detection. Multi-organ tumor detection requires separate data preparation because MRI, CT, X-ray, and ultrasound images have different visual patterns. Public datasets are strongest for brain MRI, liver CT, lung CT, kidney CT, and bone X-ray.

## Chapter 3: Methodology
The system has three main layers: user interface, AI inference, and result storage. The user selects a body category, uploads a scan, and Tumect routes the image to the matching body-part model. Each model returns a class label, confidence, risk level, and explanation.

## Chapter 4: Implementation and Testing
The web application is implemented using Next.js, TypeScript, Tailwind CSS, shadcn-style components, lucide icons, and next-themes. Testing covers image upload, file validation, result generation, history storage, responsiveness, and theme switching.

## Chapter 5: Results and Discussion
Results will include screenshots of dashboard, scan upload, prediction output, history, and model performance pages. The model section will include accuracy, precision, recall, F1-score, confusion matrix, and improvement table.

## Chapter 6: Conclusion and Future Scope
Tumect demonstrates how AI and web technologies can be used together for medical image classification. Future work includes real trained model export, larger datasets, segmentation masks, doctor review workflow, cloud inference, and more body-part-specific models.
