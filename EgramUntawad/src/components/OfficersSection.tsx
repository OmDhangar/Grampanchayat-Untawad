import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/hooks/useLanguage";
import { translations } from "@/lib/translations";

const officers = [
  {
    name: "मा.श्री.अजीज करीम शेख",
    position: "मुख्य कार्यकारी अधिकारी (IAS)",
    avatar: "/ceo.jpeg",
  },
  {
    name: "मा.श्रीमती.स्नेहा पवार",
    position: "उप मुख्य कार्यकारी अधिकारी (ग्रा.पं)",
    avatar: "/ceogp.jpeg",
  },
  {
    name: "मा.श्री.प्रदीप पवार",
    position: "गटविकास अधिकारी",
    avatar: "/asceo.jpg",
  },
  {
    name: "सौ. मनिषा राजकपूर मराठे",
    position: "लोकनियुक्त सरपंच ,ग्रा.पं.उंटावद",
    avatar: "/sarpanch.jpg",
  },
  {
    name: "श्री.सखाराम राजाराम पाटील",
    position: "उपसरपंच",
    avatar: "/upsarpanch.jpg",
  },
  {
    name: "श्री.एन.बी. देवरे",
    position: "ग्रामपंचायत अधिकारी",
    avatar: "/gramsevak.jpg",
  },
];

const OfficersSection = () => {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* TITLE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-block px-6 py-2 bg-yellow-600 text-white font-bold text-lg rounded-full shadow-md mb-4">
            {t.officers.title}
          </div>

          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            {t.officers.description}
          </p>
        </motion.div>

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
          {officers.map((officer, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.12 }}
            >
              <Card className="rounded-2xl shadow-lg hover:shadow-xl transition-all bg-white border border-gray-200">
                <div className="w-full h-2 bg-gradient-to-r from-yellow-400 to-yellow-900 rounded-t-2xl" />

                <CardContent className="p-8 text-center flex flex-col items-center">
                  {/* PROFILE IMAGE */}
                  <div className="w-32 h-32 mb-5 rounded-full overflow-hidden border-4 border-yellow-700 shadow-md">
                    <img
                      src={officer.avatar || "/placeholder.svg"}
                      alt={officer.name}
                      className="w-full h-full object-cover rounded-full transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder.svg";
                      }}
                    />
                  </div>

                  {/* NAME */}
                  <h3 className="font-semibold text-xl text-gray-900 leading-snug">
                    {officer.name}
                  </h3>

                  {/* POSITION */}
                  <p className="text-yellow-700 font-medium mt-1 text-base">
                    {officer.position}
                  </p>

                  {/* BADGE STRIP */}
                  
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OfficersSection;
