import { Router } from "express";
import { getUsersForApproval, updateUserRole } from "../controllers/admin.controller.js";
import { authenticateToken, requireRole } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireRole("admin"));
router.get("/users", getUsersForApproval);
router.patch("/users/:id/role", updateUserRole);

export default router;
