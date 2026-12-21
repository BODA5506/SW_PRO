import { Router } from "express";
import {
  createShowroom,
  getMyShowrooms,
  getAllShowrooms,
  getShowroomById,
  updateShowroom,
} from "../controllers/showroom.controller.js";
import { getShowroomListings } from "../controllers/showroomCar.controller.js";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", getAllShowrooms);
router.get("/my", authenticateToken, requireRole("showroom_owner", "admin"), getMyShowrooms);
router.post("/", authenticateToken, requireRole("showroom_owner"), createShowroom);
router.get("/:id/cars", getShowroomListings);
router.get("/:id", getShowroomById);
router.patch("/:id", authenticateToken, requireRole("showroom_owner", "admin"), updateShowroom);

export default router;
