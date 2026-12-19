import { AppError } from "../../utils/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { createCar, getAllActiveCars, getCarById, recommendCars } from "./cars.service.js";

export async function addCar(req, res) {
  try {
    const car = await createCar(req.body);
    res.status(201).json(car);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

export const listCars = asyncHandler(async (req, res) => {
  const cars = await getAllActiveCars(req.query);
  res.json(cars);
});

export const getCarDetails = asyncHandler(async (req, res) => {
  const car = await getCarById(req.params.id);
  if (!car) throw new AppError("Car not found", 404);
  res.json(car);
});

export async function getRecommendations(req, res) {
  try {
    const results = await recommendCars(req.body);
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}
