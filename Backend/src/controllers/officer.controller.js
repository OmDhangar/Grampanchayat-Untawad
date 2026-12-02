// controllers/officer.controller.js
// UPDATED: All S3 references replaced with local storage

import {Officer} from "../models/officer.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

// CHANGED: Import from localStorage instead of s3Service
import { 
  processUploadedFiles,
  deleteFile,
  getSecureFileUrl 
} from "../utils/localStorage.js";

// Get all officers
export const getAllOfficers = asyncHandler(async (req, res) => {
  const officers = await Officer.find().sort({ order: 1 });
  
  // CHANGED: Generate local URLs for officer images
  const officersWithUrls = await Promise.all(
    officers.map(async (officer) => {
      let imageUrl = officer.image;
      
      // If image is stored as a key or legacy path, generate a signed URL
      if (imageUrl && (!imageUrl.startsWith('http') || imageUrl.includes('/uploads/'))) {
        try {
          imageUrl = await getSecureFileUrl(imageUrl, req, 3600 * 24);
        } catch (error) {
          console.error(`Error generating URL for officer ${officer._id}:`, error);
        }
      }
      
      return {
        ...officer.toObject(),
        image: imageUrl
      };
    })
  );
  
  res.status(200).json({ 
    success: true, 
    officers: officersWithUrls 
  });
});

// Create officer
export const createOfficer = asyncHandler(async (req, res) => {
  const { name, position, order } = req.body;

  // Validate required fields
  if (!name || !position) {
    throw new ApiError(400, "Name and position are required");
  }

  let imagePath = null;

  // CHANGED: Upload image to local storage
  if (req.file) {
    const uploadedFiles = await processUploadedFiles([req.file], 'verified');
    if (uploadedFiles.length > 0) {
      imagePath = uploadedFiles[0].filePath;
    }
  }

  const officer = await Officer.create({
    name,
    position,
    image: imagePath,
    order: order || 0
  });

  // Generate URL for response
  let imageUrl = imagePath;
  if (imagePath && (!imagePath.startsWith('http') || imagePath.includes('/uploads/'))) {
    try {
      imageUrl = await getSecureFileUrl(imagePath, req, 3600 * 24);
    } catch (error) {
      console.error('Error generating URL:', error);
    }
  }

  res.status(201).json({ 
    success: true, 
    officer: {
      ...officer.toObject(),
      image: imageUrl
    }
  });
});

// Update officer
export const updateOfficer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, position, order } = req.body;

  const officer = await Officer.findById(id);
  if (!officer) {
    throw new ApiError(404, "Officer not found");
  }

  // Update fields
  if (name) officer.name = name;
  if (position) officer.position = position;
  if (order !== undefined) officer.order = order;

  // CHANGED: Handle image upload to local storage
  if (req.file) {
    // Delete old image if it exists
    if (officer.image) {
      try {
        // Extract key from URL if needed
        let oldKey = officer.image;
        if (oldKey.startsWith('http')) {
          const url = new URL(oldKey);
          oldKey = url.pathname.replace('/uploads/', '');
        }
        await deleteFile(oldKey);
      } catch (error) {
        console.error('Error deleting old image:', error);
      }
    }

    // Upload new image
    const uploadedFiles = await processUploadedFiles([req.file], 'verified');
    if (uploadedFiles.length > 0) {
      officer.image = uploadedFiles[0].filePath;
    }
  }

  await officer.save();

  // Generate URL for response
  let imageUrl = officer.image;
  if (imageUrl && (!imageUrl.startsWith('http') || imageUrl.includes('/uploads/'))) {
    try {
      imageUrl = await getSecureFileUrl(imageUrl, req, 3600 * 24);
    } catch (error) {
      console.error('Error generating URL:', error);
    }
  }

  res.status(200).json({ 
    success: true, 
    officer: {
      ...officer.toObject(),
      image: imageUrl
    }
  });
});

// Delete officer
export const deleteOfficer = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const officer = await Officer.findById(id);
  if (!officer) {
    throw new ApiError(404, "Officer not found");
  }

  // CHANGED: Delete image from local storage
  if (officer.image) {
    try {
      // Extract key from URL if needed
      let imageKey = officer.image;
      if (imageKey.startsWith('http')) {
        const url = new URL(imageKey);
        imageKey = url.pathname.replace('/uploads/', '');
      }
      await deleteFile(imageKey);
    } catch (error) {
      console.error('Error deleting officer image:', error);
      // Continue with deletion even if file delete fails
    }
  }

  await Officer.findByIdAndDelete(id);

  res.status(200).json({ 
    success: true, 
    message: "Officer deleted successfully" 
  });
});