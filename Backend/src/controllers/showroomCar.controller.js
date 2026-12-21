import { z } from "zod";
import { prisma } from "../config/prisma.js";

const createListingSchema = z.object({
  showroom_id: z.number().int().positive(),
  car_id: z.number().int().positive(),
  price: z.number().positive(),
  condition: z.string().trim().min(1).max(50),
  mileage_km: z.number().int().nonnegative().nullable().optional(),
  color: z.string().trim().max(50).nullable().optional(),
  status: z.string().trim().min(1).max(50),
});

const updateListingSchema = z.object({
  price: z.number().positive().optional(),
  condition: z.string().trim().min(1).max(50).optional(),
  mileage_km: z.number().int().nonnegative().nullable().optional(),
  color: z.string().trim().max(50).nullable().optional(),
  status: z.string().trim().min(1).max(50).optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
});

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function createListing(req, res, next) {
  try {
    const validation = createListingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing data",
        errors: validation.error.issues,
      });
    }

    const { showroom_id, car_id, price, ...listingData } = validation.data;

    const [showroom, car] = await Promise.all([
      prisma.showrooms.findUnique({ where: { id: showroom_id } }),
      prisma.cars.findUnique({ where: { id: car_id }, select: { id: true } }),
    ]);

    if (!showroom) return res.status(404).json({ success: false, message: "Showroom not found" });
    if (showroom.owner_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You cannot add listings to this showroom" });
    }
    if (!car) return res.status(404).json({ success: false, message: "Car not found" });

    const listing = await prisma.showroom_cars.create({
      data: {
        showroom_id,
        car_id,
        price: String(price),
        ...listingData,
      },
      include: { cars: true },
    });

    return res.status(201).json({ success: true, message: "Car listing created", listing });
  } catch (error) {
    return next(error);
  }
}

export async function updateListing(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid listing ID" });

    const validation = updateListingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing data",
        errors: validation.error.issues,
      });
    }

    const existing = await prisma.showroom_cars.findUnique({
      where: { id },
      include: { showrooms: { select: { owner_id: true } } },
    });

    if (!existing) return res.status(404).json({ success: false, message: "Listing not found" });
    if (existing.showrooms.owner_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You cannot edit this listing" });
    }

    const data = { ...validation.data };
    if (data.price !== undefined) data.price = String(data.price);

    const listing = await prisma.showroom_cars.update({
      where: { id },
      data,
      include: { cars: true },
    });

    return res.status(200).json({ success: true, message: "Listing updated", listing });
  } catch (error) {
    return next(error);
  }
}

export async function deleteListing(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid listing ID" });

    const existing = await prisma.showroom_cars.findUnique({
      where: { id },
      include: { showrooms: { select: { owner_id: true } } },
    });

    if (!existing) return res.status(404).json({ success: false, message: "Listing not found" });
    if (existing.showrooms.owner_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You cannot delete this listing" });
    }

    await prisma.showroom_cars.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Listing deleted successfully" });
  } catch (error) {
    return next(error);
  }
}

export async function getShowroomListings(req, res, next) {
  try {
    const showroomId = parseId(req.params.id);
    if (!showroomId) return res.status(400).json({ success: false, message: "Invalid showroom ID" });

    const showroom = await prisma.showrooms.findUnique({ where: { id: showroomId }, select: { id: true } });
    if (!showroom) return res.status(404).json({ success: false, message: "Showroom not found" });

    const listings = await prisma.showroom_cars.findMany({
      where: { showroom_id: showroomId },
      include: { cars: true },
      orderBy: { price: "asc" },
    });

    return res.status(200).json({ success: true, count: listings.length, listings });
  } catch (error) {
    return next(error);
  }
}
