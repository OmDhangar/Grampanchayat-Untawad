import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import useTranslation from "@/lib/useTranslation";

export default function Services() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const services = [
    { id: "birth", bgColor: "from-blue-500 to-blue-600", hoverColor: "from-blue-600 to-blue-700", route: "/apply/birth-certificate" },
    { id: "death", bgColor: "from-red-500 to-red-600", hoverColor: "from-red-600 to-red-700", route: "/apply/death-certificate" },
    { id: "marriage", bgColor: "from-pink-500 to-pink-600", hoverColor: "from-pink-600 to-pink-700", route: "/apply/marriage-certificate" },
    { id: "land", bgColor: "from-green-500 to-green-600", hoverColor: "from-green-600 to-green-700", route: "/apply/land-record-8a" },
    { id: "noOutstanding", bgColor: "from-purple-500 to-purple-600", hoverColor: "from-purple-600 to-purple-700", route: "/apply/no-outstanding-debts" },
    { id: "taxation", bgColor: "from-orange-500 to-orange-600", hoverColor: "from-orange-600 to-orange-700", route: "/apply/taxation" },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.96 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: i * 0.12,
        duration: 0.45,
        ease: "easeOut",
      },
    }),
    hover: {
      y: -6,
      transition: { duration: 0.25, ease: "easeOut" },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar />

      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {t(`services.title`)}
            </h1>
            {/* <p className="text-base text-gray-600 max-w-2xl mx-auto">
              {t(`header.subtitle`)}
            </p> */}
          </motion.div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((service, index) => (
              <motion.div
                key={index}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                className="group relative"
              >
                <div
                  className={`
                    relative bg-gradient-to-br ${service.bgColor}
                    rounded-lg shadow-md overflow-hidden
                    transition-all duration-300
                    group-hover:${service.hoverColor}
                    max-w-sm mx-auto
                  `}
                >
                  {/* Soft background accents */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full -mr-10 -mt-10" />
                  </div>

                  {/* Content */}
                  <div className="relative px-5 py-4 flex flex-col">
                    <h2 className="text-lg font-semibold text-white text-center">
                      {t(`services.${service.id}.title`)}
                    </h2>

                    <p className="text-white/90 text-xs text-center mb-3 leading-relaxed">
                      {t(`services.${service.id}.description`)}
                    </p>

                    <ul className="space-y-1 mb-4">
                      {(t(`services.${service.id}.points`) as string[]).map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-white/85 text-xs"
                        >
                          <span className="w-1.5 h-1.5 bg-white/60 rounded-full mt-1" />
                          {point}
                        </li>
                      ))}
                    </ul>

                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => navigate(service.route)}
                      className="w-full bg-white text-gray-800 py-2.5 rounded-md
                                 text-xs font-semibold flex items-center justify-center gap-2
                                 hover:bg-gray-50 transition"
                    >
                      {t("services.applyNow")}
                      <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
