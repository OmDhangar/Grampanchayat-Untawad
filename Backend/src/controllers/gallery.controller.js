import fs from "fs";
import path from "path";
import Gallery from "../models/gallery.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const uploadGalleryImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Image file is required");
  }

  const uploadDir = path.resolve(process.cwd(), "public", "uploads", "gallery");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const extension = path.extname(req.file.originalname || "") || ".jpg";
  const fileName = `gallery-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
  const destinationPath = path.join(uploadDir, fileName);

  fs.renameSync(req.file.path, destinationPath);
  const imagePath = `/uploads/gallery/${fileName}`;

  const { title, description, displayOrder } = req.body;

  const galleryItem = await Gallery.create({
    imagePath,
    title: title || "",
    description: description || "",
    displayOrder: Number(displayOrder || 0),
  });

  return res.status(201).json(
    new ApiResponse(201, galleryItem, "Gallery image uploaded successfully")
  );
});

export const getGalleryImages = asyncHandler(async (req, res) => {
  const images = await Gallery.find({}).sort({ displayOrder: 1, createdAt: -1 });
  return res.status(200).json(
    new ApiResponse(200, images, "Gallery images fetched successfully")
  );
});

export const deleteGalleryImage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const galleryItem = await Gallery.findById(id);

  if (!galleryItem) {
    throw new ApiError(404, "Gallery image not found");
  }

  // Delete file from filesystem
  const filePath = path.join(process.cwd(), "public", galleryItem.imagePath);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await Gallery.findByIdAndDelete(id);

  return res.status(200).json(
    new ApiResponse(200, {}, "Gallery image deleted successfully")
  );
});
