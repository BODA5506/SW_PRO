import { Router } from "express";
import {
  createListing,
  getMyListings,
  updateListing,
  deleteListing,
} from "../controllers/showroomCar.controller.js";

import {
  authenticateToken,
  requireRole,
} from "../middlewares/auth.middleware.js";

import { uploadImage } from "../middlewares/upload.middleware.js";

const router = Router();

router.use(
  authenticateToken,
  requireRole("showroom_owner", "admin")
);

router.get("/my", getMyListings);

// استقبال صورة واحدة مع بيانات السيارة
router.post("/", uploadImage.single("image"), createListing);

router.patch("/:id", updateListing);
router.delete("/:id", deleteListing);

export default router;