import { z } from "zod";
import { prisma } from "../config/prisma.js";

const roleSchema = z.object({
  role: z.enum(["customer", "showroom_owner"]),
});

export async function getUsersForApproval(req, res, next) {
  try {
    const users = await prisma.users.findMany({
      where: { role: "customer" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true,
      },
      orderBy: { created_at: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
      note: "The current database schema has no owner-request status. This endpoint lists customers for an administrator to review.",
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const validation = roleSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Role must be either customer or showroom_owner",
        errors: validation.error.issues,
      });
    }

    if (targetId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Administrators cannot change their own role through this endpoint",
      });
    }

    const target = await prisma.users.findUnique({
      where: { id: targetId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!target) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (target.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "This endpoint cannot modify administrator accounts",
      });
    }

    const updated = await prisma.users.update({
      where: { id: targetId },
      data: { role: validation.data.role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: validation.data.role === "showroom_owner"
        ? "User approved as a showroom owner"
        : "User role changed to customer",
      user: updated,
    });
  } catch (error) {
    return next(error);
  }
}
