
import { z } from "zod";
import { prisma } from "../config/prisma.js";

const createShowroomSchema = z.object({
  name: z.string().trim().min(2).max(150),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().max(500).nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

const updateShowroomSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  address: z.string().trim().max(500).nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
});

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Create showroom
export async function createShowroom(req, res, next) {
  try {
    const validation = createShowroomSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid showroom data",
        errors: validation.error.issues,
      });
    }

    const showroom = await prisma.showrooms.create({
      data: {
        ...validation.data,
        owner_id: req.user.id,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Showroom created successfully",
      showroom,
    });
  } catch (error) {
    return next(error);
  }
}

// Get showrooms belonging to logged-in owner
export async function getMyShowrooms(req, res, next) {
  try {
    const where =
      req.user.role === "admin"
        ? {}
        : { owner_id: req.user.id };

    const showrooms = await prisma.showrooms.findMany({
      where,
      include: {
        _count: {
          select: {
            showroom_cars: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: showrooms.length,
      showrooms,
    });
  } catch (error) {
    return next(error);
  }
}

// Get all public showrooms
export async function getAllShowrooms(req, res, next) {
  try {
    const showrooms = await prisma.showrooms.findMany({
      include: {
        _count: {
          select: {
            showroom_cars: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: showrooms.length,
      showrooms,
    });
  } catch (error) {
    return next(error);
  }
}

// Get showroom by ID
export async function getShowroomById(req, res, next) {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid showroom ID",
      });
    }

    const showroom = await prisma.showrooms.findUnique({
      where: { id },
      include: {
        showroom_cars: {
          include: {
            cars: true,
          },
          orderBy: {
            price: "asc",
          },
        },
      },
    });

    if (!showroom) {
      return res.status(404).json({
        success: false,
        message: "Showroom not found",
      });
    }

    return res.status(200).json({
      success: true,
      showroom,
    });
  } catch (error) {
    return next(error);
  }
}

// Update showroom
export async function updateShowroom(req, res, next) {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid showroom ID",
      });
    }

    const validation = updateShowroomSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid showroom data",
        errors: validation.error.issues,
      });
    }

    const existing = await prisma.showrooms.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Showroom not found",
      });
    }

    if (
      existing.owner_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this showroom",
      });
    }

    const showroom = await prisma.showrooms.update({
      where: { id },
      data: validation.data,
    });

    return res.status(200).json({
      success: true,
      message: "Showroom updated successfully",
      showroom,
    });
  } catch (error) {
    return next(error);
  }
}
