import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Award, CheckCircle, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
// Inlined AchievementNews component (slideshow-capable)
type AchievementItem = {
  id: string;
  title?: string;
  source?: string;
  date?: string;
  excerpt?: string;
  link?: string;
  image?: string;
};

function AchievementNews({
  items,
  imagesOnly = false,
}: {
  items: AchievementItem[];
  imagesOnly?: boolean;
}) {
  const slides = items.filter((i) => i.image) as AchievementItem[];
  const [index, setIndex] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!imagesOnly || slides.length <= 1) return;
    intervalRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 3500);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [imagesOnly, slides.length]);

  function prev() {
    setIndex((i) => (i - 1 + slides.length) % slides.length);
  }
  function next() {
    setIndex((i) => (i + 1) % slides.length);
  }

  if (imagesOnly) {
    if (slides.length === 0) return null;
    const current = slides[index];
    return (
      <div className="w-full mx-auto">
        <div className="relative rounded-lg overflow-hidden bg-gray-50 shadow-lg">
          <img
            src={current.image}
            alt={current.title || `achievement-${current.id}`}
            className="w-full h-96 md:h-[520px] object-cover"
          />

          <button
            onClick={prev}
            aria-label="previous"
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow"
          >
            ‹
          </button>

          <button
            onClick={next}
            aria-label="next"
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow"
          >
            ›
          </button>

          <div className="absolute left-1/2 -translate-x-1/2 bottom-3 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={`w-2 h-2 rounded-full ${i === index ? "bg-white" : "bg-white/50"}`}
                aria-label={`go-to-${i}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {items.map((it) => (
        <article
          key={it.id}
          className="flex flex-col md:flex-row bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
        >
          {it.image ? (
            <div className="w-full md:w-40 h-40 md:h-auto flex-shrink-0">
              <img src={it.image} alt={it.title} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-full md:w-40 h-40 md:h-auto flex-shrink-0 bg-gray-50 flex items-center justify-center">
              <span className="text-sm text-gray-400">News</span>
            </div>
          )}

          <div className="p-4 flex-1 flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                {it.title && <h3 className="text-lg font-semibold text-gray-900">{it.title}</h3>}
                <div className="text-sm text-gray-500">
                  {it.source && <span className="font-medium text-gray-700">{it.source}</span>}
                  {it.date && <span className="ml-2">• {it.date}</span>}
                </div>
              </div>
            </div>

            {it.excerpt && <p className="text-sm text-gray-600 mt-3 line-clamp-3">{it.excerpt}</p>}

            <div className="mt-4 flex items-center justify-between">
              <a href={it.link || "#"} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">
                Read more
              </a>

              <span className="text-xs text-gray-400">#{it.id}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const About = () => {
  // Image slider
  const images = ["/gp1.jpeg","/temple.jpg", "/gp2.jpeg", "/dam1.jpeg","/meeting.jpg","/dam2.jpeg"];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [images.length]);

  // --- Chart Data ---
  const literacyData = [
    { name: "साक्षरता", पुरुष: 780, महिला: 600 },
    { name: "रोजगार", पुरुष: 320, महिला: 450 },
  ];

  const genderRatio = [
    { name: "पुरुष", value: 1053 },
    { name: "महिला", value: 1020 },
  ];

  const casteData = [
    { name: "ST", value: 128 },
    { name: "OBC", value: 425 },
    { name: "GEN", value: 520 },
  ];

  const COLORS = ["#2563eb", "#f97316", "#22c55e"];

  const achievementItems = [
    {
      id: "news-1",
      title: "ग्रामपंचायतीची डिजिटल सेवा उत्सवात सुरू",
      source: "स्थानिक वार्ता",
      date: "२०२५-०२-१५",
      excerpt:
        "उंटावद ग्रामपंचायतीने सर्व रहिवाशांसाठी ऑनलाईन सेवा सुरू केल्या, ज्यामुळे प्रशासकीय प्रक्रियेतील पारदर्शकता वाढली.",
      link: "#",
      image: "/activities/card distrubution.jpeg",
    },
    {
      id: "news-2",
      title: "पाणीपुरवठा सुधारणेत सामुदायिक सहभाग",
      source: "ग्रामीण दैनिक",
      date: "२०२५-०५-०७",
      excerpt:
        "स्थानिक समितीने पाणीपुरवठा प्रकल्पात प्रमुख सुधारणा केल्या, ज्यामुळे पाणी वितरणात स्थिरता आली.",
      link: "#",
      image: "/activities/dam build.jpeg",
    },
    {
      id: "news-3",
      title: "शिक्षण उपक्रमांमुळे साक्षरता वाढली",
      source: "महाराष्ट्र टाइम्स",
      date: "२०२४-११-२८",
      excerpt:
        "नव्या शैक्षणिक उपक्रमांमुळे गावात साक्षरतेचे प्रमाण लक्षणीयरीत्या वाढले आहे.",
      link: "#",
      image: "/activities/health checkup.jpeg",
    },
    {
      id: "news-4",
      title: "स्वच्छता अभियानाचे यश",
      source: "लोकमत",
      date: "२०२५-०१-१२",
      excerpt:
        "गावाला खुले शौचालयमुक्त करण्याच्या प्रयत्नात यश मिळाले आणि नागरिकांचे आरोग्य सुधारले.",
      link: "#",
      image: "/activities/news4.svg",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ---------- Hero Section ---------- */}
      <section className="bg-green-50 py-16 md:py-24">
        <div className="container mx-auto px-6 md:px-10 grid md:grid-cols-2 gap-10 items-center">

          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              उंटावद ग्रामपंचायत
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              आमचे गाव टिकाऊ विकास आणि प्रगतीचे संकल्प घेऊन एक समृद्ध समुदाय आहे. 
              समृद्ध सांस्कृतिक वारस आणि आधुनिक दृष्टिकोनासह, आम्ही डिजिटल शासन 
              आणि समावेशक धोरणांद्वारे सर्व रहिवास्यांसाठी एक उज्ज्वल भविष्य निर्माण करत आहे.
            </p>

            <div className="flex gap-12 mt-6">
              <div>
                <h3 className="text-3xl font-bold text-green-600">850+</h3>
                <p className="text-gray-600 text-sm uppercase tracking-wide">
                  घरे
                </p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-green-600">95%</h3>
                <p className="text-gray-600 text-sm uppercase tracking-wide">
                  साक्षरता दर
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Smooth Slider */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative w-full h-72 md:h-96 rounded-2xl overflow-hidden shadow-xl bg-black"
          >
            <AnimatePresence mode="wait">
              {images.map(
                (img, index) =>
                  index === current && (
                    <motion.img
                      key={img}
                      src={img}
                      alt="Village"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1, ease: "easeInOut" }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ---------- Our Untawad Village ---------- */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              आमचे
              <span className="bg-gradient-to-r from-red-500 via-pink-500 to-purple-600 bg-clip-text text-transparent">
                {" "}उंटावद{" "}
              </span>
              गाव
            </h1>
            <p className="text-lg text-muted-foreground">
              प्रतिष्ठापनेनंतर समर्पण, पारदर्शकता आणि उत्कृष्टतेचे संकल्प घेऊन आमचे समुदाय सेवा करत आहे.
            </p>
          </motion.div>

          {/* ---------- Compact Graph Section ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto mb-20 bg-white rounded-xl shadow-lg border border-gray-200 p-8"
          >
            <h2 className="text-2xl font-semibold text-center mb-8 text-gray-800">
              गाव सांख्यिकी विहंगावलोकन
            </h2>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Literacy Bar */}
              <div className="h-60">
                <h3 className="text-lg font-bold text-blue-600 mb-2">
                  साक्षरता दर
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={literacyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="पुरुष" fill="#2563eb" />
                    <Bar dataKey="महिला" fill="#f97316" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Gender */}
              <div className="h-60">
                <h3 className="text-lg font-bold text-blue-600 mb-2">
                  लिंग अनुपात
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderRatio}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {genderRatio.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Caste */}
              <div className="h-60">
                <h3 className="text-lg font-bold text-blue-600 mb-2">
                  जातीय रचना
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={casteData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {casteData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Literacy & Employment Comparison */}
              <div className="h-60">
                <h3 className="text-lg font-bold text-blue-600 mb-2">
                  रोजगार व साक्षरता
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={literacyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="पुरुष" fill="#16a34a" />
                    <Bar dataKey="महिला" fill="#f59e0b" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* ---------- Map Section ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto mb-20"
          >
            <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
              आमचे स्थान — उंटावद गाव, महाराष्ट्र
            </h2>
            <div className="rounded-xl overflow-hidden shadow-lg border border-gray-300">
              <iframe
                title="Untawad Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3758.6571267640194!2d74.883369!3d21.3472049!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd9b4cf88a1f76f%3A0x16d5c8698ea8c6f6!2sUntawad%2C%20Maharashtra%20425405!5e0!3m2!1sen!2sin!4v1708941442142!5m2!1sen!2sin"
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </motion.div>

          {/* ---------- Achievements Section (redesigned with news snippets) ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
              <div className="max-w-6xl mx-auto space-y-6">
                {/* Optional top summary cards retained for quick stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                

                

                
              </div>

              {/* News snippets component */}
              <div>
                <AchievementNews items={achievementItems} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
