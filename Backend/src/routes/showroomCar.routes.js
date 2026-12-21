import { Router } from "express";
import {
  createListing,
  updateListing,
  deleteListing,
} from "../controllers/showroomCar.controller.js";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireRole("showroom_owner", "admin"));
router.post("/", createListing);
router.patch("/:id", updateListing);
router.delete("/:id", deleteListing);

export default router;
