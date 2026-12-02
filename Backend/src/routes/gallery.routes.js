import express from "express";
import {
  uploadGalleryImage,
  getGalleryImages,
  deleteGalleryImage,
} from "../controllers/gallery.controller.js";
import { verifyAdmin, verifyJWT } from "../middlewares/auth.middleware.js";
import { uploadImages } from "../middlewares/multer.middleware.js";

const router = express.Router();

router.get("/", getGalleryImages);

router.post(
  "/upload",
  verifyJWT,
  verifyAdmin,
  uploadImages.single("image"),
  uploadGalleryImage
);

router.delete("/:id", verifyJWT, verifyAdmin, deleteGalleryImage);

export default router;
