import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaCalendarAlt, FaEye, FaFileAlt, FaFilter, FaThumbtack, FaSpinner } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { blogAPI } from "@/lib/api";

interface Notice {
  _id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  images?: Array<{ signedUrl?: string; s3Key?: string; folder?: string }>;
  views?: number;
  author?: string;
  priority?: "high" | "medium" | "low";
  date?: string;
}

const NOTICE_CATEGORIES = [
  "सर्व",
  "सार्वजनिक सूचना",
  "जनसेवा",
  "कर संग्रह",
  "सण उत्सव",
  "नियोजन",
  "शिक्षण",
  "योजना"
];

const NoticeBoardHeader = () => (
  <div className="relative mb-10">
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl border border-black bg-white/90 shadow-lg backdrop-blur">
        <div className="px-6 py-8 text-center">
          <h1 className="font-tiro-marathi text-3xl xs:text-4xl font-bold tracking-wide text-indigo-700">
            ✦ सार्वजनिक सूचना फलक ✦
          </h1>
          <p className="mt-3 text-sm xs:text-base text-gray-600">
            ग्रामपंचायतीच्या महत्वाच्या सूचना व अद्ययावत माहिती
          </p>
        </div>
      </div>
    </div>
  </div>
);

const NoticeBoard = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState("सर्व");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true);

        // Fetch from backend depending on selected category
        const blogs =
          selectedCategory === "सर्व"
            ? await blogAPI.getAll()
            : await blogAPI.getByCategory(selectedCategory);

        const noticesWithData = blogs.map((blog: any) => ({
          ...blog,
          images: blog.images?.map((img: any) => ({
            ...img,
            url: img.signedUrl || img.s3Key,
          })),
          date: blog.date || new Date(blog.createdAt).toLocaleDateString("en-IN"),
          priority: blog.priority || ["high", "medium", "low"][Math.floor(Math.random() * 3)],
        }));

        setNotices(noticesWithData);
      } catch (err) {
        console.error("Failed to fetch notices:", err);
        setNotices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, [selectedCategory]);

  // Filter notices by category
  const filteredNotices = selectedCategory === "सर्व" 
    ? notices 
    : notices.filter(notice => notice.category === selectedCategory);

  // Priority labels in Marathi
  const getPriorityLabel = (priority?: string) => {
    switch(priority) {
      case "high": return "महत्वाचे";
      case "medium": return "सूचना";
      case "low": return "सामान्य";
      default: return "सामान्य";
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch(priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-amber-500";
      case "low": return "bg-emerald-500";
      default: return "bg-emerald-500";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6 font-tiro-marathi bg-gradient-to-br from-[#f9f9ff] via-[#f5f6ff] to-[#f1f4ff]">
        <div className="max-w-6xl mx-auto">
          <NoticeBoardHeader />
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="relative group">
                <div className="absolute -top-3 -left-3 text-indigo-500 z-10">
                  <FaThumbtack className="text-2xl rotate-12 drop-shadow" />
                </div>
                <div className="relative h-full rounded-2xl overflow-hidden border border-black bg-white shadow-md animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-6 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 xs:p-6 font-tiro-marathi bg-gradient-to-br from-[#f9f9ff] via-[#f5f6ff] to-[#f1f4ff]">
      <div className="max-w-6xl mx-auto">
        <NoticeBoardHeader />

        {/* Category Filter */}
        <div className="sticky top-2 z-20 mb-6 rounded-2xl bg-white border border-black shadow-sm p-4">
          <h3 className="text-sm xs:text-base font-semibold mb-3 flex items-center text-indigo-700">
            <FaFilter className="mr-2 text-indigo-500" /> श्रेणी निवडा
          </h3>
          <div className="flex flex-wrap gap-2">
            {NOTICE_CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
                className={`px-4 py-2 rounded-full text-xs xs:text-sm whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Notices Grid */}
        {filteredNotices.length === 0 ? (
          <div className="text-center py-16">
            <FaFileAlt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">सूचना उपलब्ध नाहीत</h3>
            <p className="text-gray-600">या श्रेणीमध्ये कोणत्याही सूचना नाहीत</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNotices.map((notice) => {
              const imageUrl = notice.images?.[0]?.signedUrl || notice.images?.[0]?.s3Key;
              
              return (
                <motion.div
                  key={notice._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative group transition-transform hover:-translate-y-1"
                  onClick={() => navigate(`/blogs/${notice._id}`)}
                >
                  {/* Pin Icon */}
                  <div className="absolute -top-3 -left-3 text-indigo-500 z-10">
                    <FaThumbtack className="text-2xl rotate-12 drop-shadow" />
                  </div>

                  {/* Notice Card */}
                  <div className="relative h-full rounded-2xl overflow-hidden border border-black bg-white shadow-md hover:shadow-lg transition-all cursor-pointer">
                    {/* Priority Tag */}
                    {notice.priority && (
                      <div className={`absolute top-3 right-3 ${getPriorityColor(notice.priority)} text-white text-xs px-3 py-1 rounded-full z-10`}>
                        {getPriorityLabel(notice.priority)}
                      </div>
                    )}

                    {/* Image */}
                    <div className="h-48 overflow-hidden bg-gray-100">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={notice.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.parentElement!.className += ' bg-gradient-to-br from-indigo-50 to-blue-100';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center">
                          <FaFileAlt className="w-12 h-12 text-indigo-400" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {notice.title}
                      </h3>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {notice.content.substring(0, 120)}...
                      </p>

                      {/* Footer */}
                      <div className="flex items-center justify-between text-sm text-gray-500 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-1">
                          <FaCalendarAlt className="w-4 h-4" />
                          <span>
                            {notice.date || new Date(notice.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                        </div>
                        
                        {notice.views !== undefined && (
                          <div className="flex items-center gap-1">
                            <FaEye className="w-4 h-4" />
                            <span>{notice.views}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Border */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-blue-500"></div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NoticeBoard;