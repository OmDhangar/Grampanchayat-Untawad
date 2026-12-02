import { motion } from "framer-motion";

const VillageVideoSection = () => {
  return (
    <section className="relative py-20">
      {/* Background Video */}
      <div className="absolute inset-0 w-full h-full overflow-hidden rounded-none">
        <video
          src="/village.mp4" // <-- replace with your video file
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover brightness-[0.65]"
        />
      </div>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/60"></div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl font-bold text-white mb-6"
        >
          ग्रामपंचायत उंटावद – विकासाचे नवे पर्व
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-3xl mx-auto text-lg text-white leading-relaxed mb-8"
        >
          स्वच्छता, पर्यावरण संवर्धन, डिजिटल सेवा आणि ग्रामविकासाच्या उपक्रमांची एक झलक.
        </motion.p>
      </div>
    </section>
  );
};

export default VillageVideoSection;
