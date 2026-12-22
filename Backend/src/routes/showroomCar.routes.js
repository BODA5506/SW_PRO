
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

const router = Router();

router.use(
  authenticateToken,
  requireRole("showroom_owner", "admin")
);

// Get all listings belonging to the logged-in showroom owner
router.get("/my", getMyListings);

// Create a new car listing
router.post("/", createListing);

// Update a listing
router.patch("/:id", updateListing);

// Delete a listing
router.delete("/:id", deleteListing);

export default router;
