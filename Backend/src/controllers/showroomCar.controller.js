
import { z } from "zod";
import { prisma } from "../config/prisma.js";

const carDataSchema = z.object({
  brand: z.string().trim().min(1).max(100),
  model: z.string().trim().min(1).max(100),
  year: z.number().int().min(1900).max(2100),
  body_type: z.string().trim().min(1).max(50),
  fuel_type: z.string().trim().min(1).max(50),
  transmission: z.string().trim().min(1).max(50),
  seats: z.number().int().positive(),
  description: z.string().trim().nullable().optional(),
});

const createListingSchema = z.object({
  showroom_id: z.number().int().positive(),
  car_id: z.number().int().positive().nullable().optional(),
  car: carDataSchema.optional(),
  price: z.number().positive(),
  condition: z.string().trim().min(1).max(50),
  mileage_km: z.number().int().nonnegative().nullable().optional(),
  color: z.string().trim().max(50).nullable().optional(),
  status: z.string().trim().min(1).max(50),
}).refine(
  data => data.car_id || data.car,
  {
    message: "Provide either an existing car_id or new car details",
    path: ["car"],
  }
);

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

// Create a listing and optionally create its car record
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

    const {
      showroom_id,
      car_id,
      car,
      price,
      ...listingData
    } = validation.data;

    const showroom = await prisma.showrooms.findUnique({
      where: { id: showroom_id },
    });

    if (!showroom) {
      return res.status(404).json({
        success: false,
        message: "Showroom not found",
      });
    }

    if (
      showroom.owner_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot add listings to this showroom",
      });
    }

    const listing = await prisma.$transaction(async (tx) => {
      let finalCarId = car_id;

      if (finalCarId) {
        const existingCar = await tx.cars.findUnique({
          where: { id: finalCarId },
          select: { id: true },
        });

        if (!existingCar) {
          const error = new Error("Car not found");
          error.status = 404;
          throw error;
        }
      } else {
        const newCar = await tx.cars.create({
          data: car,
        });

        finalCarId = newCar.id;
      }

      return tx.showroom_cars.create({
        data: {
          showroom_id,
          car_id: finalCarId,
          price: String(price),
          ...listingData,
        },
        include: {
          cars: true,
          showrooms: true,
        },
      });
    });

    return res.status(201).json({
      success: true,
      message: "Car listing created successfully",
      listing,
    });
  } catch (error) {
    return next(error);
  }
}

// Get listings belonging to the logged-in owner
export async function getMyListings(req, res, next) {
  try {
    const where =
      req.user.role === "admin"
        ? {}
        : {
            showrooms: {
              owner_id: req.user.id,
            },
          };

    const listings = await prisma.showroom_cars.findMany({
      where,
      include: {
        cars: true,
        showrooms: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    return next(error);
  }
}

// Update listing
export async function updateListing(req, res, next) {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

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
      include: {
        showrooms: {
          select: { owner_id: true },
        },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (
      existing.showrooms.owner_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this listing",
      });
    }

    const data = { ...validation.data };

    if (data.price !== undefined) {
      data.price = String(data.price);
    }

    const listing = await prisma.showroom_cars.update({
      where: { id },
      data,
      include: {
        cars: true,
        showrooms: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Listing updated",
      listing,
    });
  } catch (error) {
    return next(error);
  }
}

// Delete listing
export async function deleteListing(req, res, next) {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const existing = await prisma.showroom_cars.findUnique({
      where: { id },
      include: {
        showrooms: {
          select: { owner_id: true },
        },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (
      existing.showrooms.owner_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this listing",
      });
    }

    await prisma.showroom_cars.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Listing deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
}

// Get public listings of a specific showroom
export async function getShowroomListings(req, res, next) {
  try {
    const showroomId = parseId(req.params.id);

    if (!showroomId) {
      return res.status(400).json({
        success: false,
        message: "Invalid showroom ID",
      });
    }

    const showroom = await prisma.showrooms.findUnique({
      where: { id: showroomId },
      select: { id: true },
    });

    if (!showroom) {
      return res.status(404).json({
        success: false,
        message: "Showroom not found",
      });
    }

    const listings = await prisma.showroom_cars.findMany({
      where: { showroom_id: showroomId },
      include: { cars: true },
      orderBy: { price: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    return next(error);
  }
}
