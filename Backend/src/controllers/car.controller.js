import { prisma } from "../config/prisma.js";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function getAllCars(req, res, next) {
  try {
    const where = {};
    if (typeof req.query.brand === "string" && req.query.brand.trim()) {
      where.brand = { contains: req.query.brand.trim(), mode: "insensitive" };
    }
    if (typeof req.query.body_type === "string" && req.query.body_type.trim()) {
      where.body_type = { equals: req.query.body_type.trim(), mode: "insensitive" };
    }
    if (req.query.year !== undefined) {
      const year = Number(req.query.year);
      if (!Number.isInteger(year) || year < 1886) {
        return res.status(400).json({ success: false, message: "Invalid year filter" });
      }
      where.year = year;
    }

    const cars = await prisma.cars.findMany({
      where,
      include: {
        showroom_cars: {
          include: {
            showrooms: {
              select: { id: true, name: true, city: true, address: true, phone: true },
            },
          },
        },
      },
      orderBy: [{ brand: "asc" }, { model: "asc" }],
    });

    return res.status(200).json({ success: true, count: cars.length, cars });
  } catch (error) {
    return next(error);
  }
}

export async function getCarById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid car ID" });

    const car = await prisma.cars.findUnique({
      where: { id },
      include: {
        showroom_cars: {
          include: {
            showrooms: {
              select: { id: true, name: true, city: true, address: true, phone: true },
            },
          },
        },
      },
    });

    if (!car) return res.status(404).json({ success: false, message: "Car not found" });
    return res.status(200).json({ success: true, car });
  } catch (error) {
    return next(error);
  }
}
