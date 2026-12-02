import React, { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Users, Droplet, Leaf } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

// Department Data
const departments = [
  {
    id: "gp",
    nameMr: "ग्रामपंचायत सदस्य",
    nameEn: "Gram Panchayat Members",
    icon: Users,
    members: [
      { name: "सौ. मनिषा राजकपूर मराठे ", position: " लोकनियुक्त सरपंच", ward: "१" },
      { name: "श्री. सखाराम राजाराम पाटील ", position: "उपसरपंच", ward: "२" },
      { name: "श्री. गणेश रघुनाथ न्हावी", position: "सदस्य", ward: "१" },
      { name: "श्री. भिका काळू शिरसाठ", position: "सदस्या", ward: "१" },
      { name: "सौ. भारती राजेंद्र भिल", position: "सदस्या", ward: "3" },
      { name: "सौ. मोतनबाई नरेंद्र चव्हाण", position: "सदस्या", ward: "१" },
      { name: "सौ.अरुणबाई विनोद पारधी ", position: "सदस्या", ward: "२" },
      { name: "सौ. जिजाबाई सखाराम पवार ", position: "सदस्या", ward: "२" },
      { name: "सौ. जशोदाबाई  दत्तू कोळी", position: "सदस्या", ward: "३" },
        { name: "श्री. कृष्णा जामसिंग पारधी ", position: "सदस्य", ward: "३" },
    ],
  },
  {
    id: "water",
    nameMr: "ग्रामीण पाणीपुरवठा व स्वच्छता समिती",
    nameEn: "Rural Water Supply & Sanitation Committee",
    icon: Droplet,
    members: [
      { name: "श्री. नारायण कोंडूसिंग चौधरी", position: "अध्यक्ष" },
      { name: "सौ. वंदनाबाई देविदास सावळे", position: "उपाध्यक्ष" },
      { name: "श्री. देविदास बारकू भिल", position: "सदस्य" },
      { name: "सौ. जयश्री नारायण शिरसाठ", position: "सदस्या" },
      { name: "सौ. संगीता प्रकाशसिंग चौधरी", position: "सदस्या" },
      { name: "सौ. सकूबाई भिका भिल", position: "सदस्या" },
      { name: "श्री. संग्राम जयराम भिल", position: "सदस्य" },
      { name: "सौ. भिकूबाई फुलसिंग भिल", position: "सदस्या" },
      { name: "सौ. सरलाबाई आसाराम भोई", position: "सदस्या" },
      { name: "श्री. एस पी. कोळी", position: "सचिव" },
    ],
  },
  {
    id: "sanitation",
    nameMr: "संत गाडगेबाबा ग्राम स्वच्छता अभियान समिती",
    nameEn: "Sant Gadgebaba Village Cleanliness Campaign Committee",
    icon: Leaf,
    members: [
      { name: "श्री. नारायण कोंडूसिंग चौधरी", position: "अध्यक्ष" },
      { name: "सौ. वंदनाबाई देविदास सावळे", position: "उपसरपंच" },
      { name: "सौ. चंद्रकला जगन्नाथ भदाणे", position: "मुख्याध्यापक" },
      { name: "सौ. जयश्री नारायण शिरसाठ", position: "ग्रा पं सदस्या" },
      { name: "सौ. संगीता प्रकाशसिंग चौधरी", position: "ग्रा पं सदस्या" },
      { name: "श्रीमती. कल्पना मच्छिंद्र चौधरी", position: "अंगणवाडी सेविका" },
      { name: "श्री. संग्राम जयराम भिल", position: "ग्रा पं. सदस्य" },
      { name: "श्रीमती प्रतिभा राजेंद्र वाडीले", position: "आशा" },
      { name: "श्रीमती वैशाली आनंदा शिरसाठ", position: "आशा" },
      { name: "श्री. बापु बारकू भिल", position: "पा पु कर्मचारी" },
      { name: "श्री. एस पी. कोळी", position: "सचिव" },
    ],
  },
];

const Departments: React.FC = () => {
  const [activeDept, setActiveDept] = useState(departments[0]);
  const { language } = useLanguage();

  const getDeptName = (dept: typeof departments[0]) => {
    return language === "mr" ? dept.nameMr : dept.nameEn;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header Section */}
      <section className="bg-gradient-to-r from-green-50 to-blue-50 py-12 md:py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {language === "mr" ? "विभाग आणि समित्या" : "Departments & Committees"}
            </h1>
            <p className="text-lg text-gray-600">
              {language === "mr"
                ? "ग्रामपंचायत विभाग, समित्या आणि त्यांचे सदस्य"
                : "Gram Panchayat Departments, Committees and Members"}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 md:py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="grid md:grid-cols-4 gap-6">
            {/* Sidebar - Department Tabs */}
            <div className="md:col-span-1">
              <div className="sticky top-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
                  {language === "mr" ? "विभाग" : "Departments"}
                </h2>
                <div className="space-y-2">
                  {departments.map((dept) => (
                    <motion.button
                      key={dept.id}
                      onClick={() => setActiveDept(dept)}
                      whileHover={{ scale: 1.02 }}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                        activeDept.id === dept.id
                          ? "bg-green-600 text-white shadow-lg"
                          : "bg-gray-50 text-gray-700 hover:bg-green-100"
                      }`}
                    >
                      <dept.icon className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm font-medium text-left">
                        {getDeptName(dept)}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content - Department Members */}
            <div className="md:col-span-3">
              <motion.div
                key={activeDept.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6"
              >
                {/* Header */}
                <div className="flex items-center gap-4 mb-6 pb-4 border-b">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <activeDept.icon className="w-8 h-8 text-green-700" />
                  </div>
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                      {getDeptName(activeDept)}
                    </h2>
                    <p className="text-sm text-gray-600 mt-1">
                      {language === "mr"
                        ? `${activeDept.members.length} सदस्य`
                        : `${activeDept.members.length} Members`}
                    </p>
                  </div>
                </div>

                {/* Members Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm md:text-base">
                    <thead>
                      <tr className="bg-green-50 border-b-2 border-green-200">
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                          {language === "mr" ? "अ.क्र." : "No."}
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                          {language === "mr" ? "नाव" : "Name"}
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                          {language === "mr" ? "पद" : "Position"}
                        </th>
                        {activeDept.id === "gp" && (
                          <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            {language === "mr" ? "प्रभाग" : "Ward"}
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {activeDept.members.map((member, index) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="border-b hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-gray-700 font-medium">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-gray-900">{member.name}</td>
                          <td className="px-4 py-3 text-gray-700">{member.position}</td>
                          {activeDept.id === "gp" && (
                            <td className="px-4 py-3 text-gray-700 font-medium">
                              {member.ward || "-"}
                            </td>
                          )}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Stats */}
                <div className="mt-6 pt-4 border-t flex gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                    {language === "mr"
                      ? `एकूण: ${activeDept.members.length} सदस्य`
                      : `Total: ${activeDept.members.length} Members`}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Departments;
