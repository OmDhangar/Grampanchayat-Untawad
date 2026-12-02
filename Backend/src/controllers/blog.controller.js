// controllers/blog.controller.js
// UPDATED: All S3 references replaced with local storage

import Blog from "../models/blog.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// CHANGED: Import from localStorage instead of s3Service
import { 
  getFileDownloadUrl, 
  processUploadedFiles 
} from "../utils/localStorage.js";

// Get all blogs with file URLs
export const getBlogs = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    
    const blogs = await Blog.find(filter);

    // CHANGED: Generate local URLs for images
    const signedBlogs = await Promise.all(
      blogs.map(async (blog) => {
        const signedImages = await Promise.all(
          blog.images.map(async (img) => {
            // CHANGED: getFileDownloadUrl now returns local URLs (no expiry needed)
            const url = await getFileDownloadUrl(img.s3Key, 60 * 60 * 24 * 7, req);
            return {
              ...img.toObject?.() || img,
              signedUrl: url,
            };
          })
        );

        return {
          ...blog.toObject(),
          images: signedImages,
        };
      })
    );

    res.status(200).json(signedBlogs);
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
};

// Get single blog by ID
export const getBlogById = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);
    if (!blog) {
      throw new ApiError(404, "Blog not found");
    }

    // CHANGED: Generate local URLs for images
    const signedImages = await Promise.all(
      blog.images.map(async (img) => {
        const url = await getFileDownloadUrl(img.s3Key, 60 * 60 * 24 * 7, req);
        return {
          ...img.toObject?.() || img,
          signedUrl: url,
        };
      })
    );

    res.status(200).json({
      ...blog.toObject(),
      images: signedImages,
    });
  } catch (error) {
    console.error("Error fetching blog by ID:", error);
    res.status(500).json({ error: "Failed to fetch blog" });
  }
});

// Create new blog
export const createBlog = async (req, res) => {
  try {
    const { title, content, category, folder = "unverified" } = req.body;

    // CHANGED: Upload images to local storage
    const uploadedFiles = await processUploadedFiles(req.files, folder);

    const blog = new Blog({
      title,
      content,
      category,
      images: uploadedFiles.map((file) => ({
        s3Key: file.s3Key,
        folder: file.folder,
      })),
    });

    await blog.save();
    res.status(201).json(blog);
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ error: "Failed to create blog" });
  }
};

// Get blogs by category
export const getBlogsByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  const blogs = await Blog.find({ category }).sort({ createdAt: -1 });
  
  // CHANGED: Generate local URLs for each blog's images
  const blogsWithUrls = await Promise.all(
    blogs.map(async (blog) => {
      const signedImages = await Promise.all(
        blog.images.map(async (img) => {
          const url = await getFileDownloadUrl(img.s3Key, 60 * 60 * 24 * 7, req);
          return {
            ...img.toObject?.() || img,
            signedUrl: url,
          };
        })
      );

      return {
        ...blog.toObject(),
        images: signedImages,
      };
    })
  );
  
  res.status(200).json({ success: true, blogs: blogsWithUrls });
});

// Get all blogs
export const getAllBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  
  // CHANGED: Generate local URLs for each blog's images
  const blogsWithUrls = await Promise.all(
    blogs.map(async (blog) => {
      const signedImages = await Promise.all(
        blog.images.map(async (img) => {
          const url = await getFileDownloadUrl(img.s3Key, 60 * 60 * 24 * 7, req);
          return {
            ...img.toObject?.() || img,
            signedUrl: url,
          };
        })
      );

      return {
        ...blog.toObject(),
        images: signedImages,
      };
    })
  );
  
  res.status(200).json({ success: true, blogs: blogsWithUrls });
});

// Update blog
export const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Build updates from body fields (only include provided fields)
  const { title, content, category, folder = 'unverified', existingImages } = req.body;
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (content !== undefined) updates.content = content;
  if (category !== undefined) updates.category = category;

  // Parse existing images sent from frontend (if any)
  let existing = [];
  if (existingImages) {
    try {
      existing = JSON.parse(existingImages);
    } catch (err) {
      console.warn('Failed to parse existingImages:', err);
    }
  }

  // Process newly uploaded files (if any)
  let newImages = [];
  if (req.files && req.files.length > 0) {
    const uploadedFiles = await processUploadedFiles(req.files, folder);
    newImages = uploadedFiles.map((file) => ({
      s3Key: file.s3Key,
      folder: file.folder,
    }));
  }

  // Merge existing images (remaining) with newly uploaded ones
  const mergedImages = [...(Array.isArray(existing) ? existing : []), ...newImages];
  if (mergedImages.length > 0) updates.images = mergedImages;

  const blog = await Blog.findByIdAndUpdate(id, updates, { new: true });
  if (!blog) throw new ApiError(404, "Blog not found");

  // Generate signed URLs for returned blog images
  const signedImages = await Promise.all(
    blog.images.map(async (img) => {
      const url = await getFileDownloadUrl(img.s3Key, 60 * 60 * 24 * 7, req);
      return {
        ...img.toObject?.() || img,
        signedUrl: url,
      };
    })
  );

  res.status(200).json({ success: true, blog: { ...blog.toObject(), images: signedImages } });
});

// Delete blog
export const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const blog = await Blog.findByIdAndDelete(id);
  if (!blog) throw new ApiError(404, "Blog not found");

  // TODO: Optionally delete associated files from local storage
  // This can be done using deleteFile function from localStorage.js

  res.status(200).json({ success: true, message: "Blog deleted successfully" });
});