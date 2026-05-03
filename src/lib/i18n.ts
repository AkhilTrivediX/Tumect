import { BodyPartId, RiskLevel } from "@/lib/tumect-data";

export type AppLanguage = "en" | "hi";

export const languageStorageKey = "tumect.language";

const bodyLabels = {
  en: {
    brain: "Brain",
    liver: "Liver",
    lung: "Lung",
    kidney: "Kidney",
    bone: "Bone",
  },
  hi: {
    brain: "मस्तिष्क",
    liver: "लीवर",
    lung: "फेफड़े",
    kidney: "किडनी",
    bone: "हड्डी",
  },
} as const;

const bodyModalities = {
  en: {
    brain: "MRI",
    liver: "CT / MRI",
    lung: "X-ray / CT",
    kidney: "CT / Ultrasound",
    bone: "X-ray / MRI",
  },
  hi: {
    brain: "एमआरआई",
    liver: "सीटी / एमआरआई",
    lung: "एक्स-रे / सीटी",
    kidney: "सीटी / अल्ट्रासाउंड",
    bone: "एक्स-रे / एमआरआई",
  },
} as const;

const bodyShortNotes = {
  en: {
    brain: "MRI review",
    liver: "CT or MRI",
    lung: "Chest imaging",
    kidney: "Renal CT",
    bone: "X-ray review",
  },
  hi: {
    brain: "एमआरआई जांच",
    liver: "सीटी या एमआरआई",
    lung: "छाती की इमेजिंग",
    kidney: "रिनल सीटी",
    bone: "एक्स-रे जांच",
  },
} as const;

const riskLabels = {
  en: {
    Low: "Low",
    Moderate: "Moderate",
    High: "High",
    Review: "Review",
  },
  hi: {
    Low: "कम",
    Moderate: "मध्यम",
    High: "उच्च",
    Review: "समीक्षा",
  },
} as const;

const findingLabels = {
  en: {
    glioma: "glioma",
    meningioma: "meningioma",
    "pituitary tumor": "pituitary tumor",
    "no tumor": "no tumor",
    "benign bone tumor": "benign bone tumor",
    "malignant bone tumor": "malignant bone tumor",
    "normal bone scan": "normal bone scan",
    "liver tumor pattern": "liver tumor pattern",
    "no clear liver tumor pattern": "no clear liver tumor pattern",
    "lung nodule or tumor pattern": "lung nodule or tumor pattern",
    "no clear lung mass pattern": "no clear lung mass pattern",
    "kidney tumor pattern": "kidney tumor pattern",
    "no clear kidney tumor pattern": "no clear kidney tumor pattern",
  },
  hi: {
    glioma: "ग्लियोमा",
    meningioma: "मेनिन्जियोमा",
    "pituitary tumor": "पिट्यूटरी ट्यूमर",
    "no tumor": "कोई ट्यूमर नहीं",
    "benign bone tumor": "सौम्य हड्डी ट्यूमर",
    "malignant bone tumor": "घातक हड्डी ट्यूमर",
    "normal bone scan": "सामान्य हड्डी स्कैन",
    "liver tumor pattern": "लीवर ट्यूमर पैटर्न",
    "no clear liver tumor pattern": "स्पष्ट लीवर ट्यूमर पैटर्न नहीं",
    "lung nodule or tumor pattern": "फेफड़े की गांठ या ट्यूमर पैटर्न",
    "no clear lung mass pattern": "स्पष्ट फेफड़े के मास का पैटर्न नहीं",
    "kidney tumor pattern": "किडनी ट्यूमर पैटर्न",
    "no clear kidney tumor pattern": "स्पष्ट किडनी ट्यूमर पैटर्न नहीं",
  },
} as const;

export const dictionaries = {
  en: {
    languageLabel: "Language",
    languageNames: { en: "English", hi: "Hindi" },
    nav: {
      home: "Home",
      scan: "New Scan",
      history: "History",
      about: "About",
      more: "More",
      performance: "Performance",
      methodology: "How it works",
    },
    shell: {
      mobileSubtitle: "AI scan analyzer",
      workspace: "Personal scan review workspace",
      bottomBadge: "Review support",
      bottomText:
        "Use Tumect to upload a scan, read the finding card, and revisit earlier results when needed.",
      brandTag: "Scan review assistant",
      uploadButton: "Upload scan",
      pwa: "PWA",
    },
    common: {
      history: "History",
      startScan: "Start a scan",
      openHistory: "Open history",
      viewAll: "View all",
      clear: "Clear",
      save: "Save",
      saved: "Saved",
      remove: "Remove",
      exportReport: "Export report",
      addNote: "Add a personal note",
      confidence: "Confidence",
      predictedCategory: "Predicted category",
      recommendedNextSteps: "Recommended next steps",
      selectedCategory: "Selected category",
      aiResult: "AI result",
      scanPreview: "Scan preview",
      noSavedResults: "No saved results yet.",
      noMatches: "No saved results match the current filters.",
      allBodyAreas: "All body areas",
      allRiskLevels: "All risk levels",
      searchSavedScans: "Search saved scans",
    },
    home: {
      badgePrimary: "AI-assisted scan review",
      badgeSecondary: "Private local session",
      title: "Upload a scan and review the result in a few simple steps.",
      description:
        "Tumect gives you one place to choose the body region, upload an image, read the predicted finding, and keep the result nearby if you want to revisit it later.",
      gettingStartedTitle: "Getting started",
      gettingStartedDescription:
        "Use the scan workspace for a new analysis, or come back to saved results from history.",
      acceptedScansTitle: "Accepted scans",
      actionsTitle: "What you can do here",
      uploadNotes: [
        "MRI, CT, X-ray, and similar exported scan images",
        "JPG, PNG, WEBP, or BMP up to 5 MB",
        "One image per analysis session",
      ],
      useCases: [
        "Check a newly uploaded scan",
        "Review the result and recommended next steps",
        "Save important findings for later",
      ],
      quickHelp: [
        {
          title: "Choose the closest match",
          text: "Pick the body area that best fits the uploaded image before starting the analysis.",
        },
        {
          title: "Read the finding card",
          text: "Use the predicted category, confidence, and follow-up guidance as a structured review aid.",
        },
        {
          title: "Keep what matters",
          text: "Save important results, add notes, and revisit them later from the history page.",
        },
      ],
      historyTile: {
        title: "History",
        note: "Saved results",
      },
      safety:
        "Tumect supports scan review and decision support. It does not replace radiology review or medical diagnosis.",
    },
    scan: {
      pageTitle: "Scan analysis",
      pageDescription:
        "Upload a medical scan image, select the organ pathway, try a built-in example if needed, and review the generated finding card.",
      categoryTitle: "Scan category",
      categoryDescription: "Select the body area that best matches your uploaded scan.",
      uploadTitle: "Upload scan",
      uploadDescription:
        "Drag in a scan, choose a file from your device, or try an example for the selected body area.",
      chooseScanImage: "Choose scan image",
      uploadHint: "JPG, PNG, WEBP, or BMP up to 5 MB",
      tryExamplePrefix: "Try",
      fileTooLarge: "Please keep the scan image below 5 MB.",
      invalidFile: "Please upload a JPG, PNG, WEBP, or BMP scan image.",
      loadSampleError: "Could not load the selected sample scan.",
      uploadBeforeRun: "Upload a scan image before running Tumect.",
      analyzeError: "Tumect could not analyze this scan.",
      analyzing: "Analyzing scan",
      analyzeButton: "Run Tumect analysis",
      previewPlaceholder: "Preview appears after upload",
      resultWaitingDescription: "The prediction card will be generated after analysis.",
      resultWaitingText:
        "Tumect will show tumor category, confidence, risk level, explanation, and suggested follow-up.",
      resultDescriptionSuffix: "scan analysis output",
      saveResult: "Save result",
      savedToHistory: "Saved to history",
      exampleLabels: {
        brain: "Brain example",
        liver: "Liver example",
        lung: "Lung example",
        kidney: "Kidney example",
        bone: "Bone example",
      },
    },
    history: {
      pageTitle: "Saved results",
      pageDescription:
        "Review saved analyses, revisit prior findings, and keep personal notes alongside each result.",
      tableTitle: "Saved scan history",
      tableDescription: "Keep important findings close, add notes, and filter past analyses.",
      recentPredictions: "Recent results",
      emptySummary: "No saved scans yet. Run an analysis to start building a local review history.",
      insights: {
        savedResults: "Saved results",
        savedResultsNote: "Available in local history",
        importantItems: "Important items",
        importantItemsNote: "Marked for quick return",
        recentAreas: "Recent areas",
        noRecentAreas: "No recent areas",
      },
      highPrioritySuffixSingle: "high-priority result",
      highPrioritySuffixPlural: "high-priority results",
    },
    about: {
      title: "About Tumect",
      description:
        "Tumect is a browser-based imaging review workspace designed for AI-assisted tumor screening from uploaded scan images.",
      cards: [
        {
          title: "Everyday workflow",
          text: "Tumect focuses on fast upload, organ-specific routing, structured result review, and simple follow-up history.",
        },
        {
          title: "Coverage",
          text: "Connected scan pathways currently include brain, liver, lung, kidney, and bone-focused analysis.",
        },
        {
          title: "Safety note",
          text: "The application is not a medical device. Any result must be verified by trained medical professionals.",
        },
      ],
    },
    report: {
      title: "Tumect Scan Report",
      subtitle: "AI-assisted scan review summary",
      bodyArea: "Body area",
      fileName: "File name",
      createdAt: "Created",
      finding: "Finding",
      confidence: "Confidence",
      risk: "Risk level",
      explanation: "Summary",
      nextSteps: "Suggested next steps",
      note: "Personal note",
      disclaimer:
        "This report is generated for scan review support and educational use. It does not replace diagnosis by a qualified medical professional.",
    },
  },
  hi: {
    languageLabel: "भाषा",
    languageNames: { en: "English", hi: "हिंदी" },
    nav: {
      home: "होम",
      scan: "नई स्कैन",
      history: "इतिहास",
      about: "जानकारी",
      more: "और",
      performance: "प्रदर्शन",
      methodology: "कैसे काम करता है",
    },
    shell: {
      mobileSubtitle: "एआई स्कैन विश्लेषक",
      workspace: "व्यक्तिगत स्कैन समीक्षा स्थान",
      bottomBadge: "समीक्षा सहायता",
      bottomText:
        "Tumect में स्कैन अपलोड करें, परिणाम पढ़ें और ज़रूरत होने पर पुराने परिणाम फिर से देखें।",
      brandTag: "स्कैन समीक्षा सहायक",
      uploadButton: "स्कैन अपलोड करें",
      pwa: "पीडब्ल्यूए",
    },
    common: {
      history: "इतिहास",
      startScan: "स्कैन शुरू करें",
      openHistory: "इतिहास खोलें",
      viewAll: "सब देखें",
      clear: "साफ करें",
      save: "सेव",
      saved: "सेव किया गया",
      remove: "हटाएं",
      exportReport: "रिपोर्ट एक्सपोर्ट करें",
      addNote: "अपना नोट जोड़ें",
      confidence: "विश्वास स्तर",
      predictedCategory: "अनुमानित श्रेणी",
      recommendedNextSteps: "अगले सुझाए गए कदम",
      selectedCategory: "चुनी गई श्रेणी",
      aiResult: "एआई परिणाम",
      scanPreview: "स्कैन पूर्वावलोकन",
      noSavedResults: "अभी तक कोई सेव परिणाम नहीं है।",
      noMatches: "मौजूदा फ़िल्टर से कोई परिणाम मेल नहीं खाता।",
      allBodyAreas: "सभी शरीर क्षेत्र",
      allRiskLevels: "सभी जोखिम स्तर",
      searchSavedScans: "सेव स्कैन खोजें",
    },
    home: {
      badgePrimary: "एआई-सहायित स्कैन समीक्षा",
      badgeSecondary: "निजी लोकल सत्र",
      title: "स्कैन अपलोड करें और कुछ आसान चरणों में परिणाम देखें।",
      description:
        "Tumect आपको शरीर का क्षेत्र चुनने, छवि अपलोड करने, अनुमानित परिणाम पढ़ने और चाहें तो उसे बाद में देखने के लिए सेव रखने की सुविधा देता है।",
      gettingStartedTitle: "शुरुआत करें",
      gettingStartedDescription:
        "नई जांच के लिए स्कैन कार्यक्षेत्र का उपयोग करें या इतिहास से सेव परिणाम दोबारा देखें।",
      acceptedScansTitle: "स्वीकार्य स्कैन",
      actionsTitle: "आप यहां क्या कर सकते हैं",
      uploadNotes: [
        "एमआरआई, सीटी, एक्स-रे और इसी तरह की एक्सपोर्ट की गई स्कैन छवियां",
        "JPG, PNG, WEBP, या BMP, अधिकतम 5 MB",
        "एक विश्लेषण सत्र में एक छवि",
      ],
      useCases: [
        "नया अपलोड किया गया स्कैन जांचें",
        "परिणाम और सुझाए गए अगले कदम देखें",
        "महत्वपूर्ण परिणाम बाद के लिए सेव रखें",
      ],
      quickHelp: [
        {
          title: "सबसे सही क्षेत्र चुनें",
          text: "विश्लेषण शुरू करने से पहले वही शरीर क्षेत्र चुनें जो अपलोड की गई छवि से सबसे अधिक मेल खाता हो।",
        },
        {
          title: "परिणाम कार्ड पढ़ें",
          text: "अनुमानित श्रेणी, विश्वास स्तर और फॉलो-अप मार्गदर्शन को संरचित समीक्षा सहायता की तरह उपयोग करें।",
        },
        {
          title: "ज़रूरी चीज़ें संभालकर रखें",
          text: "महत्वपूर्ण परिणाम सेव करें, नोट जोड़ें और बाद में इतिहास पेज से फिर देखें।",
        },
      ],
      historyTile: {
        title: "इतिहास",
        note: "सेव परिणाम",
      },
      safety:
        "Tumect स्कैन समीक्षा और निर्णय सहायता के लिए है। यह रेडियोलॉजी समीक्षा या चिकित्सकीय निदान का विकल्प नहीं है।",
    },
    scan: {
      pageTitle: "स्कैन विश्लेषण",
      pageDescription:
        "मेडिकल स्कैन छवि अपलोड करें, सही अंग क्षेत्र चुनें, चाहें तो उदाहरण आज़माएं और परिणाम कार्ड देखें।",
      categoryTitle: "स्कैन श्रेणी",
      categoryDescription: "वह शरीर क्षेत्र चुनें जो आपके अपलोड किए गए स्कैन से सबसे अधिक मेल खाता हो।",
      uploadTitle: "स्कैन अपलोड करें",
      uploadDescription:
        "स्कैन को यहां ड्रैग करें, डिवाइस से फ़ाइल चुनें या चुने गए शरीर क्षेत्र के लिए उदाहरण उपयोग करें।",
      chooseScanImage: "स्कैन छवि चुनें",
      uploadHint: "JPG, PNG, WEBP, या BMP, अधिकतम 5 MB",
      tryExamplePrefix: "उदाहरण आज़माएं",
      fileTooLarge: "कृपया स्कैन छवि 5 MB से कम रखें।",
      invalidFile: "कृपया JPG, PNG, WEBP, या BMP स्कैन छवि अपलोड करें।",
      loadSampleError: "चुना गया उदाहरण स्कैन लोड नहीं हो सका।",
      uploadBeforeRun: "Tumect चलाने से पहले स्कैन छवि अपलोड करें।",
      analyzeError: "Tumect इस स्कैन का विश्लेषण नहीं कर सका।",
      analyzing: "स्कैन विश्लेषित हो रहा है",
      analyzeButton: "Tumect विश्लेषण चलाएं",
      previewPlaceholder: "अपलोड के बाद पूर्वावलोकन यहां दिखेगा",
      resultWaitingDescription: "विश्लेषण के बाद परिणाम कार्ड दिखेगा।",
      resultWaitingText:
        "Tumect ट्यूमर श्रेणी, विश्वास स्तर, जोखिम स्तर, विवरण और सुझाए गए अगले कदम दिखाएगा।",
      resultDescriptionSuffix: "स्कैन विश्लेषण परिणाम",
      saveResult: "परिणाम सेव करें",
      savedToHistory: "इतिहास में सेव किया गया",
      exampleLabels: {
        brain: "मस्तिष्क उदाहरण",
        liver: "लीवर उदाहरण",
        lung: "फेफड़ा उदाहरण",
        kidney: "किडनी उदाहरण",
        bone: "हड्डी उदाहरण",
      },
    },
    history: {
      pageTitle: "सेव परिणाम",
      pageDescription:
        "सेव विश्लेषण देखें, पुराने परिणाम दोबारा खोलें और हर परिणाम के साथ अपने नोट रखें।",
      tableTitle: "सेव स्कैन इतिहास",
      tableDescription: "महत्वपूर्ण परिणाम पास रखें, नोट जोड़ें और पुराने विश्लेषण फ़िल्टर करें।",
      recentPredictions: "हाल के परिणाम",
      emptySummary: "अभी तक कोई सेव स्कैन नहीं है। विश्लेषण चलाकर स्थानीय इतिहास बनाएं।",
      insights: {
        savedResults: "सेव परिणाम",
        savedResultsNote: "लोकल इतिहास में उपलब्ध",
        importantItems: "महत्वपूर्ण आइटम",
        importantItemsNote: "जल्दी लौटने के लिए चिह्नित",
        recentAreas: "हाल के क्षेत्र",
        noRecentAreas: "हाल में कोई क्षेत्र नहीं",
      },
      highPrioritySuffixSingle: "उच्च प्राथमिकता परिणाम",
      highPrioritySuffixPlural: "उच्च प्राथमिकता परिणाम",
    },
    about: {
      title: "Tumect के बारे में",
      description:
        "Tumect एक ब्राउज़र-आधारित इमेजिंग समीक्षा स्थान है, जो अपलोड की गई स्कैन छवियों से एआई-सहायित ट्यूमर स्क्रीनिंग के लिए बनाया गया है।",
      cards: [
        {
          title: "दैनिक उपयोग",
          text: "Tumect तेज़ अपलोड, अंग-विशिष्ट मार्ग, संरचित परिणाम समीक्षा और सरल फॉलो-अप इतिहास पर ध्यान देता है।",
        },
        {
          title: "कवरेज",
          text: "फिलहाल मस्तिष्क, लीवर, फेफड़े, किडनी और हड्डी-केंद्रित विश्लेषण जुड़े हुए हैं।",
        },
        {
          title: "सुरक्षा नोट",
          text: "यह एप्लिकेशन चिकित्सा उपकरण नहीं है। किसी भी परिणाम की पुष्टि प्रशिक्षित चिकित्सा विशेषज्ञ द्वारा होनी चाहिए।",
        },
      ],
    },
    report: {
      title: "Tumect स्कैन रिपोर्ट",
      subtitle: "एआई-सहायित स्कैन समीक्षा सारांश",
      bodyArea: "शरीर क्षेत्र",
      fileName: "फ़ाइल नाम",
      createdAt: "तारीख",
      finding: "परिणाम",
      confidence: "विश्वास स्तर",
      risk: "जोखिम स्तर",
      explanation: "सारांश",
      nextSteps: "सुझाए गए अगले कदम",
      note: "व्यक्तिगत नोट",
      disclaimer:
        "यह रिपोर्ट स्कैन समीक्षा सहायता और शैक्षिक उपयोग के लिए बनाई गई है। यह योग्य चिकित्सा विशेषज्ञ के निदान का विकल्प नहीं है।",
    },
  },
} as const;

export function getDictionary(language: AppLanguage) {
  return dictionaries[language];
}

export function getLanguageLocale(language: AppLanguage) {
  return language === "hi" ? "hi-IN" : "en-IN";
}

export function getBodyPartLabel(bodyPart: BodyPartId, language: AppLanguage) {
  return bodyLabels[language][bodyPart];
}

export function getBodyPartModality(bodyPart: BodyPartId, language: AppLanguage) {
  return bodyModalities[language][bodyPart];
}

export function getBodyPartShortNote(bodyPart: BodyPartId, language: AppLanguage) {
  return bodyShortNotes[language][bodyPart];
}

export function getRiskLabel(risk: RiskLevel, language: AppLanguage) {
  return riskLabels[language][risk];
}

export function translateFindingLabel(label: string, language: AppLanguage) {
  return findingLabels[language][label as keyof typeof findingLabels.en] ?? label;
}
