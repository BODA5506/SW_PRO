import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { addCar, getCarDetails, getRecommendations, listCars } from "./cars.controller.js";
import { carIdParams, listCarsQuery } from "./cars.validators.js";

const router = Router();

router.get("/", validate({ query: listCarsQuery }), listCars);
router.get("/:id", validate({ params: carIdParams }), getCarDetails);
router.post("/", addCar);
router.post("/recommendations", getRecommendations);

export default router;
