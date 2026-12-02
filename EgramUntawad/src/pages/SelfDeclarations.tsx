import React from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FileText } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { translations } from "@/lib/translations";

const documents = [
  {
    id: 1,
    titleMr: "कोणत्याही-योजनेचा-लाभ-न-घेतल्याचे-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - No Scheme Benefit",
    url: "/कोणत्याही-योजनेचा-लाभ-न-घेतल्याचे-स्वयंघोषणापत्र.pdf",
  },
  {
    id: 2,
    titleMr: "परित्यक्ता-असल्याबाबत-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - Abandoned",
    url: "/परितक्या-असल्याबाबत-स्वयंघोषणापत्र.pdf",
  },
  {
    id: 3,
    titleMr: "रहिवाशी-दाखला-स्व-घोषणापत्र",
    titleEn: "Self Declaration - Residence Certificate",
    url: "/रहिवाशी_दाखला_स्व_घोषणापत्र.pdf",
  },
  {
    id: 4,
    titleMr: "विधवा-असल्याबाबत-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - Widow",
    url: "/विधवा-असल्याबाबत-स्वयंघोषणापत्र-1.pdf",
  },
  {
    id: 5,
    titleMr: "विभक्त-कुटुंब-असल्यास-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - Separated Family",
    url: "/विभक्त-कुटुंब-असल्यास-स्वयंघोषणापत्र.pdf",
  },
  {
    id: 6,
    titleMr: "वीज-जोडणी-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - Electricity Connection",
    url: "/वीज-जोडणी-स्वयंघोषणापत्र.pdf",
  },
  {
    id: 7,
    titleMr: "शौचालय-असल्याबाबत-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - Toilet Facility",
    url: "/शौचालय-असल्याबाबत-स्वयंघोषणापत्र.pdf",
  },
  {
    id: 8,
    titleMr: "जिवंत-असल्याबाबत-स्वयंघोषणापत्र",
    titleEn: "Self Declaration - Alive/Existence",
    url: "/हयात-असल्याबाबत-स्वयंघोषणापत्र.pdf",
  },
];

const SelfDeclarations: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];

  const getTitle = (doc: typeof documents[0]) => {
    return language === "mr" ? doc.titleMr : doc.titleEn;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header Section */}
      <section className="bg-gradient-to-r from-green-50 to-blue-50 py-12 md:py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {language === "mr" ? "स्वयंघोषणापत्रे" : "Self Declarations"}
            </h1>
            <p className="text-lg text-gray-600">
              {language === "mr"
                ? "आवश्यक स्वयंघोषणापत्रे PDF स्वरूपात डाउनलोड करा"
                : "Download required self-declaration documents in PDF format"}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Documents Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="grid gap-4">
            {documents.map((doc, index) => (
              <motion.a
                key={doc.id}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group flex items-center gap-4 p-5 border-2 border-gray-200 rounded-lg hover:border-green-600 hover:bg-green-50 transition-all"
              >
                <div className="flex-shrink-0 p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-grow">
                  <h3 className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors">
                    {getTitle(doc)}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {language === "mr" ? "PDF डाउनलोड करा" : "Download PDF"}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <svg
                    className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </motion.a>
            ))}
          </div>

          {/* Info Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200"
          >
            <h3 className="font-semibold text-gray-900 mb-3">
              {language === "mr" ? "महत्वाचे सूचना" : "Important Information"}
            </h3>
            <ul className="space-y-2 text-gray-700 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  {language === "mr"
                    ? "सर्व स्वयंघोषणापत्रे PDF स्वरूपात उपलब्ध आहेत"
                    : "All self-declaration documents are available in PDF format"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  {language === "mr"
                    ? "डाउनलोड करुन आवश्यक तपशील भरून ग्रामपंचायत कार्यालयात जमा करा"
                    : "Download, fill in the required details, and submit to the Gram Panchayat office"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>
                  {language === "mr"
                    ? "मूळ कागदपत्र सत्यापनासाठी आणणे अनिवार्य आहे"
                    : "Original documents are required for verification"}
                </span>
              </li>
            </ul>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SelfDeclarations;
