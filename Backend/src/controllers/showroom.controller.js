import { z } from "zod";
import { prisma } from "../config/prisma.js";

const createShowroomSchema = z.object({
  name: z.string().trim().min(2).max(150),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().max(500).optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
});

const updateShowroomSchema = createShowroomSchema.partial().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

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

export async function getMyShowrooms(req, res, next) {
  try {
    const showrooms = await prisma.showrooms.findMany({
      where: { owner_id: req.user.id },
      include: {
        _count: { select: { showroom_cars: true } },
      },
      orderBy: { id: "desc" },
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

export async function getAllShowrooms(req, res, next) {
  try {
    const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
    const showrooms = await prisma.showrooms.findMany({
      where: city ? { city: { contains: city, mode: "insensitive" } } : {},
      select: {
        id: true,
        name: true,
        city: true,
        address: true,
        latitude: true,
        longitude: true,
        phone: true,
        showroom_cars: {
          select: { id: true, car_id: true, price: true, condition: true, status: true },
        },
      },
      orderBy: { name: "asc" },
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

export async function getShowroomById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid showroom ID" });

    const showroom = await prisma.showrooms.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        city: true,
        address: true,
        latitude: true,
        longitude: true,
        phone: true,
        showroom_cars: {
          include: {
            cars: true,
          },
        },
      },
    });

    if (!showroom) return res.status(404).json({ success: false, message: "Showroom not found" });
    return res.status(200).json({ success: true, showroom });
  } catch (error) {
    return next(error);
  }
}

export async function updateShowroom(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid showroom ID" });

    const validation = updateShowroomSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid showroom data",
        errors: validation.error.issues,
      });
    }

    const showroom = await prisma.showrooms.findUnique({ where: { id } });
    if (!showroom) return res.status(404).json({ success: false, message: "Showroom not found" });

    if (showroom.owner_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You cannot edit this showroom" });
    }

    const updated = await prisma.showrooms.update({
      where: { id },
      data: validation.data,
    });

    return res.status(200).json({ success: true, message: "Showroom updated", showroom: updated });
  } catch (error) {
    return next(error);
  }
}
