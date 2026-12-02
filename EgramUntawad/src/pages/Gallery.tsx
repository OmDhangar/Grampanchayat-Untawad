import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/hooks/useLanguage";
import { translations } from "@/lib/translations";
import { apiClient } from "@/lib/api";
import { resolveSchemeAssetUrl } from "@/lib/schemes";


// ----------------------
// STUNNING GOVT TITLE BAR
// ----------------------
const GalleryHeader: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative mb-16"
    >
      <div className="py-6 relative">

        {/* Text content */}
        <div className="relative z-10 text-center px-6">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-4xl md:text-5xl font-extrabold tracking-wide text-gray-900"
          >
            {t.gallery.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg mt-4 text-gray-600 max-w-2xl mx-auto"
          >
            {t.gallery.description}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
};



// ----------------------
// YOUR IMAGES
// ----------------------
const allImages: string[] = [

  "/Gp photos/20250531_101432AMByGPSMapCamera.jpg",
  "/Gp photos/20250618_93249AMByGPSMapCamera.jpg",
  "/Gp photos/20250621_80011amByGPSMapCamera(1).jpg",
  "/Gp photos/20250621_80011amByGPSMapCamera.jpg",
  "/Gp photos/20250621_80826amByGPSMapCamera.jpg",
  "/Gp photos/20250621_81905amByGPSMapCamera.jpg",
  "/Gp photos/20250621_82210AMByGPSMapCamera.jpg",
  "/Gp photos/20250621_82929AMByGPSMapCamera.jpg",
  "/Gp photos/20250621_83003AMByGPSMapCamera.jpg",
  "/Gp photos/20250813_110841AMByGPSMapCamera.jpg",
  "/Gp photos/20250917_130502.jpg",
  "/Gp photos/Photo from N.B(1).Deore",
  "/Gp photos/Photo from N.B(10).Deore",
  "/Gp photos/Photo from N.B(11).Deore",
  "/Gp photos/Photo from N.B(12).Deore",
  "/Gp photos/Photo from N.B(13).Deore",
  "/Gp photos/Photo from N.B(14).Deore",
  "/Gp photos/Photo from N.B(15).Deore",
  "/Gp photos/Photo from N.B(16).Deore",
  "/Gp photos/Photo from N.B(17).Deore",
  "/Gp photos/Photo from N.B(18).Deore",
  "/Gp photos/Photo from N.B(19).Deore",
  "/Gp photos/Photo from N.B(2).Deore",
  "/Gp photos/Photo from N.B(20).Deore",
  "/Gp photos/Photo from N.B(21).Deore",
  "/Gp photos/Photo from N.B(22).Deore",
  "/Gp photos/Photo from N.B(23).Deore",
  "/Gp photos/Photo from N.B(24).Deore",
  "/Gp photos/Photo from N.B(25).Deore",
  "/Gp photos/Photo from N.B(26).Deore",
  "/Gp photos/Photo from N.B(27).Deore",
  "/Gp photos/Photo from N.B(28).Deore",
  "/Gp photos/Photo from N.B(3).Deore",
  "/Gp photos/Photo from N.B(4).Deore",
  "/Gp photos/Photo from N.B(5).Deore",
  "/Gp photos/Photo from N.B(6).Deore",
  "/Gp photos/Photo from N.B(7).Deore",
  "/Gp photos/Photo from N.B(8).Deore",
  "/Gp photos/Photo from N.B(9).Deore",
  "/Gp photos/Photo from N.B.Deore",
  "/Gp photos/अंगणवाडी.jpg",
];

const sliderImages = allImages;
const gridImages = allImages;




// ========================================================================
// FULL GALLERY PAGE — WITH CINEMATIC SLIDESHOW + LIGHTBOX + GRID
// ========================================================================
const Gallery: React.FC = () => {
  const [dynamicImages, setDynamicImages] = useState<string[]>([]);
  const [combinedImages, setCombinedImages] = useState<string[]>(allImages);
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [openLightbox, setOpenLightbox] = useState(false);

  const INITIAL_COUNT = 9;
  const LOAD_MORE_COUNT = 10;
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  const gridRef = useRef<HTMLDivElement | null>(null);

  const { language } = useLanguage();
  const t = translations[language];

  const getFullImageUrl = (path: string) => {
    if (path.startsWith("http")) return path;
    const baseURL = String(apiClient.defaults.baseURL || "");
    const apiOrigin = baseURL.replace(/\/api\/?$/, "");
    return `${apiOrigin}${path}`;
  };

  useEffect(() => {
    const fetchDynamicImages = async () => {
      try {
        const response = await apiClient.get("/gallery");
        const data = response.data;
        if (data.success && data.data) {
          const fetchedPaths = data.data.map((item: any) => getFullImageUrl(item.imagePath));
          setDynamicImages(fetchedPaths);
          setCombinedImages([...allImages, ...fetchedPaths]);
        }
      } catch (error) {
        console.error("Failed to fetch dynamic gallery images:", error);
      }
    };
    fetchDynamicImages();
  }, []);

  const sliderImages = combinedImages;
  const gridImages = combinedImages;

  const displayedImages = gridImages.slice(0, visibleCount);
  const hasMore = visibleCount < gridImages.length;

  // thumbnail scroller ref
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const scrollThumbnails = (dir: "left" | "right") => {
    const el = thumbRef.current;
    if (!el) return;
    const distance = 300; // fixed distance for smoother feel
    el.scrollBy({ left: dir === "left" ? -distance : distance, behavior: "smooth" });
  };


  // -------------------------
  // Auto Slide (Pause if lightbox open)
  // -------------------------
  useEffect(() => {
    if (openLightbox) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % sliderImages.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [openLightbox]);

  const nextSlider = () =>
    setCurrent((prev) => (prev + 1) % sliderImages.length);

  const prevSlider = () =>
    setCurrent((prev) => (prev - 1 + sliderImages.length) % sliderImages.length);


  const openImage = (index: number) => {
    setCurrent(index);
    setZoom(1);
    setOpenLightbox(true);
  };

  const closeLightbox = () => {
    setZoom(1);
    setOpenLightbox(false);
  };

  const nextImage = () =>
    setCurrent((prev) => (prev + 1) % gridImages.length);

  const prevImage = () =>
    setCurrent((prev) => (prev - 1 + gridImages.length) % gridImages.length);

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 2.5));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.8));


  const handleViewMore = () => {
    setVisibleCount((prev) =>
      Math.min(prev + LOAD_MORE_COUNT, gridImages.length)
    );
  };

  const handleViewLess = () => {
    setVisibleCount(INITIAL_COUNT);
  };


  // Keyboard events for Lightbox
  useEffect(() => {
    if (!openLightbox) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-" || e.key === "_") zoomOut();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openLightbox]);




  // ========================================================================
  // PAGE RENDER
  // ========================================================================
  return (
    <>
      <Navbar />
      <section className="relative min-h-screen bg-[#f7f9f4] pt-28 md:pt-32 pb-12 px-4">
        <div className="relative z-10 max-w-7xl mx-auto">

          {/* Title Bar */}
          <GalleryHeader />


          {/* ------------------------ */}
          {/*  CINEMATIC SLIDESHOW     */}
          {/* ------------------------ */}
          <div className="relative max-w-5xl mx-auto mb-16 group">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl border border-black/20 bg-black h-[240px] sm:h-[300px] md:h-[380px] lg:h-[460px]">

              {/* vignette */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.8))] pointer-events-none z-10" />

              <AnimatePresence>
                <motion.img
                  key={current}
                  src={encodeURI(sliderImages[current])}
                  alt="Slideshow"
                  loading="lazy"
                  className="w-full h-full object-contain absolute inset-0"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                />
              </AnimatePresence>

              {/* Left Arrow */}
              <motion.button
                onClick={prevSlider}
                whileHover={{ scale: 1.1 }}
                className="absolute top-1/2 -translate-y-1/2 left-4 bg-white/10 hover:bg-white/30 p-3 rounded-full text-white shadow-lg backdrop-blur-md z-20 opacity-0 group-hover:opacity-100 transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </motion.button>

              {/* Right Arrow */}
              <motion.button
                onClick={nextSlider}
                whileHover={{ scale: 1.1 }}
                className="absolute top-1/2 -translate-y-1/2 right-4 bg-white/10 hover:bg-white/30 p-3 rounded-full text-white shadow-lg backdrop-blur-md z-20 opacity-0 group-hover:opacity-100 transition"
              >
                <ChevronRight className="w-6 h-6" />
              </motion.button>
            </div>

            {/* Under-text */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-center mt-4 text-gray-600"
            >
              <p className="text-sm md:text-base font-medium">
                {(t.gallery as any).subtitle || "Captured moments from Grampanchayat Wathode activities"}
              </p>
            </motion.div>
          </div>




          {/* Thumbnail scroller */}
          <div className="max-w-7xl mx-auto mb-6 relative">
            <button
              onClick={() => scrollThumbnails("left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/80 rounded-full shadow hidden sm:inline-flex"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div
              ref={thumbRef}
              className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth py-2 px-6"
              style={{ scrollSnapType: "x mandatory" }}
            >
              {sliderImages.map((img, idx) => (
                <div
                  key={img + idx}
                  className="flex-shrink-0 w-36 h-24 rounded-md overflow-hidden cursor-pointer shadow-sm"
                  onClick={() => openImage(idx)}
                  style={{ scrollSnapAlign: "start" }}
                >
                  <img src={encodeURI(img)} alt={`thumb-${idx}`} loading="lazy" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <button
              onClick={() => scrollThumbnails("right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/80 rounded-full shadow hidden sm:inline-flex"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </div>

          {/* ------------------------ */}
          {/*   IMAGE GRID (masonry-like) */}
          {/* ------------------------ */}
          <div
            ref={gridRef}
            className="columns-1 sm:columns-2 lg:columns-3 gap-6"
          >
            <AnimatePresence>
              {displayedImages.map((img, i) => (
                <motion.div
                  key={img + i}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ scale: 1.04 }}
                  className="rounded-xl overflow-hidden shadow-md cursor-pointer mb-6 break-inside-avoid border border-green-900/20"
                  onClick={() => openImage(i)}
                >
                  <img
                    src={encodeURI(img)}
                    alt={`gallery-${i}`}
                    loading="lazy"
                    className="w-full h-auto max-h-96 object-cover block"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>




          {/* View More / Less Button */}
          <div className="flex justify-center mt-10">
            <motion.button
              onClick={hasMore ? handleViewMore : handleViewLess}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-2.5 rounded-full backdrop-blur-md bg-white/20 text-green-900 font-semibold border border-green-700/40 shadow-md hover:bg-white/40 hover:border-green-800/60 transition duration-300"
            >
              {hasMore ? t.gallery.viewMore : t.gallery.viewLess}
            </motion.button>
          </div>

        </div>
      </section>




      {/* ------------------------ */}
      {/*       LIGHTBOX           */}
      {/* ------------------------ */}
      <AnimatePresence>
        {openLightbox && (
          <motion.div
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            {/* vignette overlays */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,0,0,0.6),transparent_60%),radial-gradient(circle_at_bottom,rgba(0,0,0,0.7),transparent_60%)]" />


            {/* Main box */}
            <div
              className="relative max-w-5xl w-[90vw] max-h-[80vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >

              {/* top controls */}
              <div className="flex justify-between items-center w-full mb-3 text-white text-sm">
                <button
                  onClick={closeLightbox}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 transition"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>

                <span className="px-3 py-1 rounded-full bg-white/10">
                  {current + 1} / {gridImages.length}
                </span>
              </div>




              {/* Center image with arrows */}
              <div className="relative flex-1 flex items-center justify-center w-full bg-black rounded-xl overflow-hidden shadow-2xl">

                {/* left arrow */}
                <button
                  onClick={prevImage}
                  className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full backdrop-blur-md"
                >
                  <ChevronLeft />
                </button>

                {/* actual image */}
                <motion.img
                  src={encodeURI(gridImages[current])}
                  alt={`preview-${current}`}
                  className="max-h-[70vh] max-w-full object-contain"
                  animate={{ scale: zoom }}
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                />

                {/* right arrow */}
                <button
                  onClick={nextImage}
                  className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full backdrop-blur-md"
                >
                  <ChevronRight />
                </button>
              </div>




              {/* bottom zoom controls */}
              <div className="mt-4 flex items-center justify-center gap-4 text-white">
                <button
                  onClick={zoomOut}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md"
                >
                  <ZoomOut className="w-4 h-4" />
                  <span>Zoom Out</span>
                </button>

                <button
                  onClick={zoomIn}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md"
                >
                  <ZoomIn className="w-4 h-4" />
                  <span>Zoom In</span>
                </button>
              </div>

              <p className="mt-3 text-xs text-gray-300 text-center">
                Use ← / → arrows, + / - keys and Esc to close.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>




      <Footer />
    </>
  );
};

export default Gallery;
