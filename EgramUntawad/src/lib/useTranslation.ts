import { translations } from "./translations";

const en = {
  header: {
    title: "विविध दाखले ",
    subtitle: "खालीलपैकी सरकारी दाखले उपलब्ध आहेत. अधिक माहितीसाठी प्रत्येक सेवेसाठी 'आता अर्ज करा' बटणावर क्लिक करा."
  },
  button: {
    applyNow: "Apply Now"
  },
  services: {
    birth: {
      title: "Birth Certificate",
      subtitle: "जन्म प्रमाणपत्र",
      description: "Apply online for official birth registration.",
      points: [
        "Child’s full name",
        "Date & place of birth",
        "Parent details",
        "Hospital / Doctor certificate"
      ]
    },
    death: {
      title: "Death Certificate",
      subtitle: "मृत्यू प्रमाणपत्र",
      description: "Request official death registration certificate.",
      points: [
        "Deceased person details",
        "Date & place of death",
        "Relative information",
        "Hospital / Doctor certificate"
      ]
    },
    marriage: {
      title: "Marriage Certificate",
      subtitle: "विवाह प्रमाणपत्र",
      description: "Digitally apply for marriage registration.",
      points: [
        "Bride & Groom details",
        "Marriage date & place",
        "Witness information",
        "Photos & ID proof"
      ]
    },
    land: {
      title: "Land Record (8A)",
      subtitle: "८अ भूमि अभिलेख",
      description: "Apply for digitally signed land records.",
      points: [
        "Land owner name",
        "Survey / Gat number",
        "Village & Taluka"
      ]
    },
    noOutstanding: {
      title: "No Outstanding Dues",
      subtitle: "थकबाकी नसल्याचा दाखला",
      description: "Get certification for zero pending dues.",
      points: [
        "Property tax clearance",
        "Water tax clearance",
        "Panchayat verification"
      ]
    },
    taxation: {
      title: "Property / Water Tax",
      subtitle: "घरपट्टी / पाणीपट्टी",
      description: "Pay and manage taxes online.",
      points: [
        "Property tax payment",
        "Water tax payment",
        "Online receipt download"
      ]
    }
  }
};

const mr = {
  header: {
    title: "नागरिक सेवा",
    subtitle: "आवेदन करा, ट्रॅक करा आणि ग्रामपंचायत सेवा डिजिटलरीत्या व्यवस्थापित करा"
  },
  button: {
    applyNow: "आवेदन करा"
  },
services: {
  birth: {
    title: "जन्म प्रमाणपत्र",
    subtitle: "जन्म प्रमाणपत्र",
    description: "अधिकृत जन्म नोंदणीसाठी ऑनलाइन अर्ज करा.",
    points: [
      "बालकाचे पूर्ण नाव",
      "जन्माची तारीख व ठिकाण",
      "पालकांची माहिती",
      "रुग्णालय / डॉक्टरांचे प्रमाणपत्र"
    ]
  },
  death: {
    title: "मृत्यू प्रमाणपत्र",
    subtitle: "मृत्यू प्रमाणपत्र",
    description: "अधिकृत मृत्यू नोंदणी प्रमाणपत्रासाठी अर्ज करा.",
    points: [
      "मृत व्यक्तीची संपूर्ण माहिती",
      "मृत्यूची तारीख व ठिकाण",
      "नातेवाईकांची माहिती",
      "रुग्णालय / डॉक्टरांचे प्रमाणपत्र"
    ]
  },
  marriage: {
    title: "विवाह प्रमाणपत्र",
    subtitle: "विवाह प्रमाणपत्र",
    description: "विवाह नोंदणीसाठी डिजिटल पद्धतीने अर्ज करा.",
    points: [
      "वधू व वर यांची माहिती",
      "विवाहाची तारीख व ठिकाण",
      "साक्षीदारांची माहिती",
      "छायाचित्रे व ओळखपत्र"
    ]
  },
  land: {
    title: "८अ भूमि अभिलेख",
    subtitle: "८अ भूमि अभिलेख",
    description: "डिजिटल स्वाक्षरी असलेले भूमि अभिलेख मिळवण्यासाठी अर्ज करा.",
    points: [
      "मालकाचे नाव",
      "सर्वे / गट क्रमांक",
      "गाव व तालुका"
    ]
  },
  noOutstanding: {
    title: "थकबाकी नसल्याचा दाखला",
    subtitle: "थकबाकी नसल्याचा दाखला",
    description: "कोणतीही थकीत रक्कम नसल्याचे प्रमाणपत्र मिळवा.",
    points: [
      "मालमत्ता कर मंजुरी",
      "पाणी कर मंजुरी",
      "ग्रामपंचायत पडताळणी"
    ]
  },
  taxation: {
    title: "घरपट्टी / पाणीपट्टी",
    subtitle: "घरपट्टी / पाणीपट्टी",
    description: "कर भरणा व व्यवस्थापन ऑनलाइन पद्धतीने करा.",
    points: [
      "घरपट्टी भरणा",
      "पाणीपट्टी भरणा",
      "ऑनलाइन पावती डाउनलोड"
    ]
  }
}

};

// Form labels and messages for certificate application forms
en['forms'] = {
  birth: {
    title: 'Birth Certificate Application',
    description: 'Fill in all the required information',
    labels: {
      financialYear: 'Financial Year *',
      childName: "Child Name *",
      dateOfBirth: 'Date of Birth (dd-mm-yyyy) *',
      placeOfBirth: 'Place of Birth',
      gender: 'Gender *',
      genderOptions: { male: 'Male', female: 'Female', other: 'Other' },
      fatherName: "Father Name *",
      motherName: "Mother Name *",
      fatherOccupation: 'Father Occupation',
      motherOccupation: 'Mother Occupation',
      applicantFullNameEnglish: 'Applicant Full Name (English) *',
      applicantFullNameDevanagari: 'Applicant Full Name (Devanagari) *',
      whatsappNumber: 'WhatsApp Number (10 digits) *',
      email: 'Email',
      address: 'Address *',
      permanentAddressParent: 'Permanent Address of Parent',
      parentsAddressAtBirth: 'Parents Address at Birth',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
      documents: 'Additional Documents (Optional, max 5)',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
    loginRequired: 'Please login to submit the form',
    paymentRequired: 'Payment receipt is required',
    success: 'Application submitted successfully!',
  },
  death: {
    title: 'Death Certificate Application',
    description: 'Fill in all the required information',
    labels: {
      financialYear: 'Financial Year *',
      nameOfDeceased: 'Name of Deceased *',
      aadhaarNumber: 'Aadhaar Number (12 digits)',
      dateOfDeath: 'Date of Death (dd-mm-yyyy) *',
      address: 'Address *',
      causeOfDeath: 'Cause of Death *',
      applicantFullNameEnglish: 'Applicant Full Name (English) *',
      whatsappNumber: 'WhatsApp Number (10 digits) *',
      email: 'Email',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
      documents: 'Additional Documents (Optional, max 5)',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
    loginRequired: 'Please login to submit the form',
    paymentRequired: 'Payment receipt is required',
    success: 'Application submitted successfully!',
  },
  marriage: {
    title: 'Marriage Certificate Application',
    description: 'Fill in all the required information',
    sectionTitles: {
      marriageDetails: 'Marriage Details',
      husbandDetails: 'Husband Details',
      wifeDetails: 'Wife Details',
      applicantDetails: 'Applicant Details',
    },
    labels: {
      dateOfMarriage: 'Date of Marriage *',
      placeOfMarriage: 'Place of Marriage *',
      HusbandName: 'Husband Name *',
      HusbandAadhaar: 'Husband Aadhaar (12 digits) *',
      HusbandAge: 'Husband Age (min 21) *',
      HusbandFatherName: 'Husband Father Name',
      HusbandAddress: 'Husband Address',
      HusbandOccupation: 'Husband Occupation',
      wifeName: 'Wife Name *',
      wifeAadhaar: 'Wife Aadhaar (12 digits) *',
      wifeAge: 'Wife Age (min 18) *',
      wifeFatherName: 'Wife Father Name',
      wifeAddress: 'Wife Address',
      wifeOccupation: 'Wife Occupation',
      applicantFullName: 'Applicant Full Name *',
      whatsappNumber: 'WhatsApp Number (10 digits) *',
      email: 'Email',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
      documents: 'Additional Documents (Optional, max 5)',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
    loginRequired: 'Please login to submit the form',
    paymentRequired: 'Payment receipt is required',
    success: 'Application submitted successfully!',
  },
  land: {
    title: 'Land Record 8A Application',
    description: 'Fill in all the required information',
    labels: {
      ownersName: "Owner's Name *",
      village: 'Village *',
      taluka: 'Taluka *',
      district: 'District *',
      accountNumber: 'Account Number *',
      whatsappNumber: 'WhatsApp Number (10 digits) *',
      email: 'Email',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
  },
  noOutstanding: {
    title: 'No Outstanding Debts Certificate Application',
    description: 'Fill in all the required information',
    labels: {
      financialYear: 'Financial Year *',
      propertyOwnerName: 'Property Owner Name *',
      aadhaarCardNumber: 'Aadhaar Card Number (12 digits) *',
      villageName: 'Village Name *',
      wardNo: 'Ward Number *',
      streetNameNumber: 'Street Name/Number *',
      propertyNumber: 'Property Number *',
      applicantFullNameEnglish: 'Applicant Full Name (English) *',
      applicantAadhaarNumber: 'Applicant Aadhaar Number (12 digits) *',
      whatsappNumber: 'WhatsApp Number (10 digits) *',
      email: 'Email',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
  },
  digital712: {
    title: 'Digital Signed 7/12 Application',
    description: 'Fill in all the required information',
    labels: {
      ownersName: "Owner's Name *",
      village: 'Village *',
      taluka: 'Taluka *',
      district: 'District *',
      surveyNumber: 'Survey Number *',
      whatsappNumber: 'WhatsApp Number (10 digits) *',
      email: 'Email',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
  },
  taxation: {
    title: 'Taxation Application',
    description: 'Fill in tax related information',
    labels: {
      financialYear: 'Financial Year *',
      applicantName: 'Applicant Name *',
      mobileNumber: 'Mobile Number *',
      email: 'Email',
      taxPayerNumber: 'Tax Payer Number *',
      address: 'Address *',
      utrNumber: 'UTR Number *',
      paymentReceipt: 'Payment Receipt (Image) *',
    },
    submit: 'Submit Application',
    submitting: 'Submitting...',
    cancel: 'Cancel',
  }
};

mr['forms'] = {
  birth: {
    title: 'जन्म प्रमाणपत्र अर्ज',
    description: 'सर्व आवश्यक माहिती भरा',
    labels: {
      financialYear: 'आर्थिक वर्ष *',
      childName: 'बालकाचे नाव *',
      dateOfBirth: 'जन्म तारीख (dd-mm-yyyy) *',
      placeOfBirth: 'जन्माचे ठिकाण',
      gender: 'लिंग *',
      genderOptions: { male: 'पुरुष', female: 'स्त्री', other: 'इतर' },
      fatherName: 'वडिलांचे नाव *',
      motherName: 'आईचे नाव *',
      fatherOccupation: 'वडिलांचे व्यवसाय',
      motherOccupation: 'आईचे व्यवसाय',
      applicantFullNameEnglish: 'आवेदकाचे पूर्ण नाव (English) *',
      applicantFullNameDevanagari: 'आवेदकाचे पूर्ण नाव (देवनागरी) *',
      whatsappNumber: 'WhatsApp नंबर (10 अंक) *',
      email: 'ईमेल',
      address: 'पत्ता *',
      permanentAddressParent: 'पालकांचा स्थायी पत्ता',
      parentsAddressAtBirth: 'जन्मवेळी पालकांचा पत्ता',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
      documents: 'अतिरिक्त दस्तऐवज (ऐच्छिक, कमाल 5)',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
    loginRequired: 'कृपया फॉर्म सबमिट करण्यासाठी लॉगिन करा',
    paymentRequired: 'पेमेंट रसीद आवश्यक आहे',
    success: 'अर्ज यशस्वीरित्या सबमिट झाला!',
  },
  death: {
    title: 'मृत्यू प्रमाणपत्र अर्ज',
    description: 'सर्व आवश्यक माहिती भरा',
    labels: {
      financialYear: 'आर्थिक वर्ष *',
      nameOfDeceased: 'मृत व्यक्तीचे नाव *',
      aadhaarNumber: 'आधार क्रमांक (12 अंक)',
      dateOfDeath: 'मृत्यू तारीख (dd-mm-yyyy) *',
      address: 'पत्ता *',
      causeOfDeath: 'मृत्यूचे कारण *',
      applicantFullNameEnglish: 'आवेदकाचे पूर्ण नाव (English) *',
      whatsappNumber: 'WhatsApp नंबर (10 अंक) *',
      email: 'ईमेल',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
      documents: 'अतिरिक्त दस्तऐवज (ऐच्छिक, कमाल 5)',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
    loginRequired: 'कृपया फॉर्म सबमिट करण्यासाठी लॉगिन करा',
    paymentRequired: 'पेमेंट रसीद आवश्यक आहे',
    success: 'अर्ज यशस्वीरित्या सबमिट झाला!',
  },
  marriage: {
    title: 'विवाह प्रमाणपत्र अर्ज',
    description: 'सर्व आवश्यक माहिती भरा',
    sectionTitles: {
      marriageDetails: 'विवाह तपशील',
      husbandDetails: 'वराचे तपशील',
      wifeDetails: 'वधूचे तपशील',
      applicantDetails: 'आवेदक तपशील',
    },
    labels: {
      dateOfMarriage: 'विवाह तारीख *',
      placeOfMarriage: 'विवाह ठिकाण *',
      HusbandName: 'वराचे नाव *',
      HusbandAadhaar: 'वराचा आधार (12 अंक) *',
      HusbandAge: 'वर वय (किमान 21) *',
      HusbandFatherName: 'वराचे वडिलांचे नाव',
      HusbandAddress: 'वराचा पत्ता',
      HusbandOccupation: 'वराचा व्यवसाय',
      wifeName: 'वधूचे नाव *',
      wifeAadhaar: 'वधूचा आधार (12 अंक) *',
      wifeAge: 'वधू वय (किमान 18) *',
      wifeFatherName: 'वधूच्या वडिलांचे नाव',
      wifeAddress: 'वधूचा पत्ता',
      wifeOccupation: 'वधूचा व्यवसाय',
      applicantFullName: 'आवेदकाचे पूर्ण नाव *',
      whatsappNumber: 'WhatsApp नंबर (10 अंक) *',
      email: 'ईमेल',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
      documents: 'अतिरिक्त दस्तऐवज (ऐच्छिक, कमाल 5)',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
    loginRequired: 'कृपया फॉर्म सबमिट करण्यासाठी लॉगिन करा',
    paymentRequired: 'पेमेंट रसीद आवश्यक आहे',
    success: 'अर्ज यशस्वीरित्या सबमिट झाला!',
  },
  land: {
    title: '८अ भूमि अभिलेख अर्ज',
    description: 'सर्व आवश्यक माहिती भरा',
    labels: {
      ownersName: 'मालकाचे नाव *',
      village: 'गाव *',
      taluka: 'तालुका *',
      district: 'जिल्हा *',
      accountNumber: 'खाते क्रमांक *',
      whatsappNumber: 'WhatsApp नंबर (10 अंक) *',
      email: 'ईमेल',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
  },
  noOutstanding: {
    title: 'थकबाकी नसल्याचा दाखला अर्ज',
    description: 'सर्व आवश्यक माहिती भरा',
    labels: {
      financialYear: 'आर्थिक वर्ष *',
      propertyOwnerName: 'मालमत्ता मालकाचे नाव *',
      aadhaarCardNumber: 'आधार क्रमांक (12 अंक) *',
      villageName: 'गावाचे नाव *',
      wardNo: 'वार्ड नंबर *',
      streetNameNumber: 'रस्त्याचे नाव/क्रमांक *',
      propertyNumber: 'संपत्ती क्रमांक *',
      applicantFullNameEnglish: 'आवेदकाचे पूर्ण नाव (English) *',
      applicantAadhaarNumber: 'आवेदक आधार क्रमांक (12 अंक) *',
      whatsappNumber: 'WhatsApp नंबर (10 अंक) *',
      email: 'ईमेल',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
  },
  digital712: {
    title: 'डिजिटल साइन 7/12 अर्ज',
    description: 'सर्व आवश्यक माहिती भरा',
    labels: {
      ownersName: 'मालकाचे नाव *',
      village: 'गाव *',
      taluka: 'तालुका *',
      district: 'जिल्हा *',
      surveyNumber: 'सर्वे नंबर *',
      whatsappNumber: 'WhatsApp नंबर (10 अंक) *',
      email: 'ईमेल',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
  },
  taxation: {
    title: 'कर अर्ज',
    description: 'कर संबंधित माहिती भरा',
    labels: {
      financialYear: 'आर्थिक वर्ष *',
      applicantName: 'आवेदकाचे नाव *',
      mobileNumber: 'मोबाईल नंबर *',
      email: 'ईमेल',
      taxPayerNumber: 'करदाता क्रमांक *',
      address: 'पत्ता *',
      utrNumber: 'UTR नंबर *',
      paymentReceipt: 'पेमेंट रसीद (इमेज) *',
    },
    submit: 'अर्ज सबमिट करा',
    submitting: 'सबमिट करत आहे...',
    cancel: 'रद्द करा',
  }
};

function deepMerge(a: Record<string, any> = {}, b: Record<string, any> = {}) {
  const out: Record<string, any> = { ...a };
  for (const k of Object.keys(b)) {
    const bv = b[k];
    const av = a ? a[k] : undefined;
    if (
      bv && typeof bv === "object" && !Array.isArray(bv) &&
      av && typeof av === "object" && !Array.isArray(av)
    ) {
      out[k] = deepMerge(av, bv);
    } else {
      out[k] = bv;
    }
  }
  return out;
}

// Use central translations as the base for all shared strings (services, header, etc.).
// Only merge local `forms` definitions into the central translations so form labels
// are available without overwriting shared keys that the app expects from
// `src/lib/translations.ts`.
const baseEn = translations.en || {};
const baseMr = translations.mr || {};

const resources: Record<string, any> = {
  en: {
    ...baseEn,
    services: deepMerge(baseEn.services || {}, en.services || {}),
    forms: deepMerge(baseEn.forms || {}, en.forms || {}),
  },
  mr: {
    ...baseMr,
    services: deepMerge(baseMr.services || {}, mr.services || {}),
    forms: deepMerge(baseMr.forms || {}, mr.forms || {}),
  },
};

export function useTranslation() {
  const rawLang = typeof window !== "undefined"
    ? (localStorage.getItem("lang") || localStorage.getItem("language") || "en")
    : "en";
  const lang = typeof rawLang === "string" ? rawLang.toLowerCase() : "en";

  function t(path: string): any {
    const parts = path.split(".");
    let cur: any = resources[lang] || resources["en"];
    for (const p of parts) {
      if (cur == null) return path;
      cur = cur[p];
    }
    return cur ?? path;
  }

  function changeLanguage(newLang: string) {
    const normalized = String(newLang || "").toLowerCase();
    localStorage.setItem("lang", normalized);
    // Also set `language` key for compatibility with LanguageContext
    localStorage.setItem("language", normalized);
    if (typeof window !== "undefined") window.location.reload();
  }

  return { t, lang, changeLanguage };
}

export default useTranslation;
