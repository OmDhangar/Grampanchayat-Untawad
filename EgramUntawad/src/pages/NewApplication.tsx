import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Baby, Heart, Landmark, Receipt, FileCheck, Calculator } from "lucide-react";
import { translations } from "@/lib/translations";

const applicationTypes = [
  {
    id: "birth-certificate",
    name: "Birth Certificate",
    description: "Apply for a birth certificate",
    icon: Baby,
    path: "/apply/birth-certificate",
  },
  {
    id: "death-certificate",
    name: "Death Certificate",
    description: "Apply for a death certificate",
    icon: FileText,
    path: "/apply/death-certificate",
  },
  {
    id: "marriage-certificate",
    name: "Marriage Certificate",
    description: "Apply for a marriage certificate",
    icon: Heart,
    path: "/apply/marriage-certificate",
  },
  {
    id: "land-record-8a",
    name: "Land Record 8A",
    description: "Apply for land record 8A certificate",
    icon: Landmark,
    path: "/apply/land-record-8a",
  },
  {
    id: "no-outstanding-debts",
    name: "No Outstanding Debts",
    description: "Apply for no outstanding debts certificate",
    icon: Receipt,
    path: "/apply/no-outstanding-debts",
  },
  {
    id: "digital-signed-712",
    name: "Digital Signed 712",
    description: "Apply for digital signed 712 certificate",
    icon: FileCheck,
    path: "/apply/digital-signed-712",
  },
  {
    id: "taxation",
    name: "Taxation",
    description: "Submit taxation application",
    icon: Calculator,
    path: "/apply/taxation",
  },
];

const NewApplication = () => {
  const navigate = useNavigate();
  const t = translations[language];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <section className="py-14 md:py-20 border-b bg-white">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="max-w-3xl mx-auto text-center"
              >
                <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
                  {t.services.title}
                </h1>
                <p className="text-lg text-gray-600 leading-relaxed">
                  {t.services.description}
                </p>
              </motion.div>
            </div>
          </section>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applicationTypes.map((appType, index) => {
              const Icon = appType.icon;
              return (
                <motion.div
                  key={appType.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card
                    className="cursor-pointer rounded-xl border bg-white shadow-sm hover:shadow-md transition-all"
                    onClick={() => navigate(appType.path)}
                  >
                    <CardHeader className="pb-2">
                      <div className="w-full h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Icon className="w-10 h-10 text-primary" />
                      </div>

                      <CardTitle className="mt-4 text-xl font-semibold">
                        {appType.name}
                      </CardTitle>

                      <CardDescription className="text-sm text-gray-500">
                        {appType.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent>
                      <button
                        className="w-full bg-blue-600 text-white py-2 rounded-md font-medium hover:bg-blue-700 transition"
                      >
                        Apply Now
                      </button>
                    </CardContent>
                  </Card>

                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default NewApplication;

