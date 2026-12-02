import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  Plus, Edit2, Trash2, Image as ImageIcon, X, Upload, 
  Loader2, AlertCircle, Check, Eye 
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import apiClient, { blogAPI } from "@/lib/api";
import { toast } from "sonner";

interface BlogImage {
  s3Key: string;
  folder: string;
  signedUrl?: string;
}

interface Blog {
  _id: string;
  title: string;
  content: string;
  category: string;
  images: BlogImage[];
  createdAt: string;
  updatedAt: string;
}

interface FormData {
  title: string;
  content: string;
  category: string;
  images: File[];
}

const CATEGORIES = [
  "सार्वजनिक सूचना",
  "जनसेवा",
  "कर संग्रह",
  "सण उत्सव",
  "नियोजन",
  "शिक्षण"
];

const AdminBlogManagement = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // State Management
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("list");
  
  // Form State
  const [formData, setFormData] = useState<FormData>({
    title: "",
    content: "",
    category: CATEGORIES[0],
    images: []
  });
  const [imagePreview, setImagePreview] = useState<string[]>([]);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Modal/Dialog State
  const [viewingBlog, setViewingBlog] = useState<Blog | null>(null);
  const [deletingBlogId, setDeletingBlogId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate("/login");
    }
  }, [isAuthenticated, user, navigate]);

  // Fetch blogs
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setIsLoading(true);
        const blogs = await blogAPI.getAll();
        setBlogs(blogs || []);
      } catch (error: any) {
        console.error("Failed to fetch blogs:", error);
        toast.error("Failed to load blogs");
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchBlogs();
    }
  }, [isAuthenticated]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...files]
    }));

    // Create preview URLs
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreview(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    if (editingBlog) {
      setEditingBlog(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          images: prev.images.filter((_, i) => i !== index)
        };
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Title and content are required");
      return;
    }

    try {
      setIsSubmitting(true);

      const multipartFormData = new FormData();
      multipartFormData.append("title", formData.title);
      multipartFormData.append("content", formData.content);
      multipartFormData.append("category", formData.category);
      
      formData.images.forEach(image => {
        multipartFormData.append("documents", image);
      });

      if (editingBlog) {
        // include remaining existing images info so backend can keep them
        try {
          const existing = editingBlog.images?.map(img => ({ s3Key: img.s3Key, folder: img.folder })) || [];
          multipartFormData.append("existingImages", JSON.stringify(existing));
        } catch (err) {
          console.warn("Failed to append existingImages", err);
        }

        // Update blog
        await apiClient.put(`/blogs/${editingBlog._id}`, multipartFormData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Blog updated successfully");
      } else {
        // Create new blog
        await apiClient.post("/blogs", multipartFormData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Blog created successfully");
      }

      // Reset form
      setFormData({
        title: "",
        content: "",
        category: CATEGORIES[0],
        images: []
      });
      setImagePreview([]);
      setEditingBlog(null);
      setActiveTab("list");

      // Refresh blogs
      const refreshed = await blogAPI.getAll();
      setBlogs(refreshed || []);
    } catch (error: any) {
      console.error("Error saving blog:", error);
      toast.error(error?.response?.data?.message || "Failed to save blog");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      content: blog.content,
      category: blog.category,
      images: []
    });
    setImagePreview([]);
    setActiveTab("form");
  };

  const handleCancelEdit = () => {
    setEditingBlog(null);
    setFormData({
      title: "",
      content: "",
      category: CATEGORIES[0],
      images: []
    });
    setImagePreview([]);
  };

  const handleDelete = async () => {
    if (!deletingBlogId) return;

    try {
      setIsSubmitting(true);
      await apiClient.delete(`/blogs/${deletingBlogId}`);
      toast.success("Blog deleted successfully");
      
      setBlogs(prev => prev.filter(b => b._id !== deletingBlogId));
      setDeletingBlogId(null);
      setConfirmDelete(false);
    } catch (error: any) {
      console.error("Error deleting blog:", error);
      toast.error("Failed to delete blog");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "सार्वजनिक सूचना": "bg-blue-100 text-blue-800",
      "जनसेवा": "bg-green-100 text-green-800",
      "कर संग्रह": "bg-purple-100 text-purple-800",
      "सण उत्सव": "bg-pink-100 text-pink-800",
      "नियोजन": "bg-orange-100 text-orange-800",
      "शिक्षण": "bg-yellow-100 text-yellow-800"
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <section className="flex-1 py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-foreground mb-2">Blog Management</h1>
            <p className="text-muted-foreground">Create, edit, and manage your blogs</p>
          </motion.div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="list">All Blogs ({blogs.length})</TabsTrigger>
              <TabsTrigger value="form">
                {editingBlog ? "Edit Blog" : "Create Blog"}
              </TabsTrigger>
            </TabsList>

            {/* Blogs List Tab */}
            <TabsContent value="list" className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : blogs.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 pb-12 text-center">
                    <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No blogs yet</p>
                    <Button onClick={() => setActiveTab("form")} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Create First Blog
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="grid gap-4"
                >
                  {blogs.map((blog, index) => (
                    <motion.div
                      key={blog._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="hover:shadow-lg transition-shadow">
                        <CardContent className="pt-6">
                          <div className="flex flex-col lg:flex-row gap-4">
                            {/* Thumbnail */}
                            {blog.images && blog.images.length > 0 && blog.images[0].signedUrl && (
                              <div className="lg:w-32 lg:h-32 w-full h-40 rounded-lg overflow-hidden flex-shrink-0">
                                <img
                                  src={blog.images[0].signedUrl}
                                  alt={blog.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            {/* Content */}
                            <div className="flex-1">
                              <div className="flex flex-col gap-2 mb-3">
                                <h3 className="text-xl font-semibold text-foreground">{blog.title}</h3>
                                <Badge className={`w-fit ${getCategoryColor(blog.category)}`}>
                                  {blog.category}
                                </Badge>
                              </div>
                              
                              <p className="text-muted-foreground line-clamp-2 mb-3">
                                {blog.content}
                              </p>

                              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mb-4">
                                <span>📅 {new Date(blog.createdAt).toLocaleDateString()}</span>
                                {blog.images?.length > 0 && (
                                  <span>🖼️ {blog.images.length} image(s)</span>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setViewingBlog(blog)}
                                  className="gap-2"
                                >
                                  <Eye className="w-4 h-4" />
                                  View
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(blog)}
                                  className="gap-2"
                                >
                                  <Edit2 className="w-4 h-4" />
                                  Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => {
                                    setDeletingBlogId(blog._id);
                                    setConfirmDelete(true);
                                  }}
                                  className="gap-2"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </TabsContent>

            {/* Create/Edit Form Tab */}
            <TabsContent value="form">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {editingBlog ? "Edit Blog" : "Create New Blog"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) =>
                          setFormData(prev => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="Enter blog title"
                        className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* Category */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Category *
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) =>
                          setFormData(prev => ({ ...prev, category: e.target.value }))
                        }
                        className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Content */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Content *
                      </label>
                      <textarea
                        value={formData.content}
                        onChange={(e) =>
                          setFormData(prev => ({ ...prev, content: e.target.value }))
                        }
                        placeholder="Enter blog content"
                        rows={6}
                        className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      />
                    </div>

                    {/* Existing Images (for edit mode) */}
                    {editingBlog && editingBlog.images && editingBlog.images.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Existing Images
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {editingBlog.images.map((img, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              className="relative group"
                            >
                              <img
                                src={img.signedUrl || ""}
                                alt={`existing-${idx}`}
                                className="w-full h-24 rounded-lg object-cover border border-input"
                              />
                              <button
                                type="button"
                                onClick={() => removeExistingImage(idx)}
                                className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* New Images Upload */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Add Images
                      </label>
                      <div className="border-2 border-dashed border-input rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImageSelect}
                          className="hidden"
                          id="image-upload"
                        />
                        <label
                          htmlFor="image-upload"
                          className="flex flex-col items-center gap-2 cursor-pointer"
                        >
                          <Upload className="w-8 h-8 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Click to upload or drag and drop
                          </span>
                          <span className="text-xs text-muted-foreground">
                            PNG, JPG, GIF up to 10MB
                          </span>
                        </label>
                      </div>

                      {/* Image Previews */}
                      {imagePreview.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                          {imagePreview.map((preview, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              className="relative group"
                            >
                              <img
                                src={preview}
                                alt={`preview-${idx}`}
                                className="w-full h-24 rounded-lg object-cover border border-input"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(idx)}
                                className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex gap-3 pt-4">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="gap-2 flex-1"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {editingBlog ? "Updating..." : "Creating..."}
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            {editingBlog ? "Update Blog" : "Create Blog"}
                          </>
                        )}
                      </Button>
                      {editingBlog && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCancelEdit}
                          disabled={isSubmitting}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* View Blog Modal */}
      <AnimatePresence>
        {viewingBlog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setViewingBlog(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-background rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-background border-b border-input p-4 flex justify-between items-center">
                <h2 className="text-2xl font-bold">{viewingBlog.title}</h2>
                <button
                  onClick={() => setViewingBlog(null)}
                  className="p-2 hover:bg-accent rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <Badge className={`w-fit ${getCategoryColor(viewingBlog.category)}`}>
                  {viewingBlog.category}
                </Badge>

                {viewingBlog.images && viewingBlog.images.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {viewingBlog.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.signedUrl}
                        alt={`blog-${idx}`}
                        className="w-full h-48 rounded-lg object-cover"
                      />
                    ))}
                  </div>
                )}

                <p className="text-muted-foreground text-sm">
                  📅 {new Date(viewingBlog.createdAt).toLocaleDateString()}
                  {viewingBlog.updatedAt !== viewingBlog.createdAt && (
                    <> • Updated: {new Date(viewingBlog.updatedAt).toLocaleDateString()}</>
                  )}
                </p>

                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="whitespace-pre-wrap text-foreground leading-relaxed">
                    {viewingBlog.content}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDelete && deletingBlogId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background rounded-lg p-6 max-w-sm w-full"
            >
              <h3 className="text-lg font-bold mb-2">Delete Blog?</h3>
              <p className="text-muted-foreground mb-6">
                Are you sure you want to delete this blog? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className="flex-1 gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setConfirmDelete(false);
                    setDeletingBlogId(null);
                  }}
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default AdminBlogManagement;
