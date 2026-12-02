import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, Loader2, AlertCircle } from "lucide-react";
import { blogAPI } from "@/lib/api";

interface BlogImage {
  signedUrl?: string;
  s3Key?: string;
  folder?: string;
}

interface BlogDetail {
  _id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: string;
  updatedAt?: string;
  images?: BlogImage[];
}

const BlogDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [blog, setBlog] = useState<BlogDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!id) {
        setError("Blog ID not provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const blogData = await blogAPI.getById(id);
        setBlog(blogData);
      } catch (err) {
        console.error("Failed to fetch blog details:", err);
        setError("Failed to load blog details. Please try again later.");
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex justify-center items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-green-700 animate-spin" />
          <p className="text-gray-600 font-medium">Loading blog details...</p>
        </motion.div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex justify-center items-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full"
        >
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 text-center mb-2">
            Error Loading Blog
          </h2>
          <p className="text-gray-600 text-center mb-6">
            {error || "Blog not found"}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="w-full px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition font-medium"
          >
            Go Back
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header with back button */}
      <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-green-700 hover:text-green-800 font-semibold transition"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
        </div>
      </div>

      {/* Main Content */}
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-8 max-w-4xl"
      >
        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            {blog.title}
          </h1>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-gray-600 border-b pb-6">
            <div className="flex items-center gap-4">
              <span>
                {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {blog.category && (
                <span className="px-4 py-1 bg-green-100 text-green-700 rounded-full font-medium text-xs">
                  {blog.category}
                </span>
              )}
            </div>
            {blog.updatedAt && blog.updatedAt !== blog.createdAt && (
              <span className="text-gray-500 text-xs">
                Updated: {new Date(blog.updatedAt).toLocaleDateString("en-IN")}
              </span>
            )}
          </div>
        </div>

        {/* Images Gallery */}
        {blog.images && blog.images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {blog.images.map((img, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="rounded-xl overflow-hidden shadow-md hover:shadow-lg transition"
                >
                  <img
                    src={img.signedUrl || img.s3Key || ""}
                    alt={`Blog image ${index + 1}`}
                    className="w-full h-64 object-cover hover:scale-105 transition duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).alt =
                        "Failed to load image";
                      (e.target as HTMLImageElement).className =
                        "w-full h-64 bg-gray-200 flex items-center justify-center";
                    }}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Blog Content */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="prose prose-green max-w-none"
        >
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <div className="text-gray-800 leading-relaxed whitespace-pre-wrap text-lg">
              {blog.content}
            </div>
          </div>
        </motion.div>

        {/* Footer Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 pt-8 border-t"
        >
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition font-semibold"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to Home
          </button>
        </motion.div>
      </motion.article>
    </div>
  );
};

export default BlogDetails;
