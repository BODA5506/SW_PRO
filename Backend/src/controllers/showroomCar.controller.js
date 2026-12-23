import { z } from "zod";
import { Readable } from "node:stream";
import { prisma } from "../config/prisma.js";
import {
  cloudinary,
  isConfigured,
} from "../config/cloudinary.js";

// =========================================================
// Validation schemas
// =========================================================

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

// =========================================================
// Helpers
// =========================================================

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function convertNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : value;
}

function normalizeMultipartBody(body) {
  const data = { ...body };

  if (data.car && typeof data.car === "string") {
    try {
      data.car = JSON.parse(data.car);
    } catch {
      const error = new Error("Invalid car data JSON");
      error.status = 400;
      throw error;
    }
  }

  for (const field of [
    "showroom_id",
    "car_id",
    "price",
    "mileage_km",
  ]) {
    if (data[field] !== undefined) {
      data[field] = convertNumber(data[field]);
    }
  }

  if (data.car && typeof data.car === "object") {
    for (const field of ["year", "seats"]) {
      if (data.car[field] !== undefined) {
        data.car[field] = convertNumber(data.car[field]);
      }
    }
  }

  if (data.car_id === null) {
    delete data.car_id;
  }

  if (data.mileage_km === null) {
    data.mileage_km = null;
  }

  if (data.color === "") {
    data.color = null;
  }

  return data;
}

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "smartcar/cars",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          image_url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    Readable.from(buffer).pipe(stream);
  });
}

async function deleteCloudinaryImage(publicId) {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary cleanup failed:", error.message);
  }
}

// =========================================================
// Create listing and optionally create its car record
// =========================================================

export async function createListing(req, res, next) {
  let uploadedImage = null;

  try {
    const normalizedBody = normalizeMultipartBody(req.body);

    const validation = createListingSchema.safeParse(normalizedBody);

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

    // Upload image if provided.
    if (req.file) {
      if (!isConfigured) {
        return res.status(503).json({
          success: false,
          message: "Image upload service is not configured",
        });
      }

      uploadedImage = await uploadToCloudinary(req.file.buffer);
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

        if (uploadedImage) {
          await tx.cars.update({
            where: { id: finalCarId },
            data: {
              image_url: uploadedImage.image_url,
            },
          });
        }
      } else {
        const newCar = await tx.cars.create({
          data: {
            ...car,
            ...(uploadedImage
              ? { image_url: uploadedImage.image_url }
              : {}),
          },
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
    if (uploadedImage?.public_id) {
      await deleteCloudinaryImage(uploadedImage.public_id);
    }

    return next(error);
  }
}

// =========================================================
// Get listings belonging to the logged-in owner
// =========================================================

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

// =========================================================
// Update listing
// =========================================================

export async function updateListing(req, res, next) {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const validation = updateListingSchema.safeParse(
      normalizeMultipartBody(req.body)
    );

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

// =========================================================
// Delete listing
// =========================================================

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

// =========================================================
// Get public listings of a specific showroom
// =========================================================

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