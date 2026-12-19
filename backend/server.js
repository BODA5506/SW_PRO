import express from "express";
import { assertEnv } from "./src/config/env.js";
import { errorHandler, notFound } from "./src/middleware/errorHandler.js";
import { seedDefaultCategories } from "./src/modules/categories/categories.service.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
import usersRoutes from "./src/modules/users/users.routes.js";
import categoriesRoutes from "./src/modules/categories/categories.routes.js";
import carsRoutes from "./src/modules/cars/cars.routes.js";
import questionsRoutes from "./src/modules/questions/questions.routes.js";
import answersRoutes from "./src/modules/answers/answers.routes.js";
import buyerRoutes from "./src/modules/buyer/buyer.routes.js";

assertEnv();

const app = express();
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/cars", carsRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/answers", answersRoutes);
app.use("/api", buyerRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  await seedDefaultCategories();
  console.log(`Server running on http://localhost:${PORT}`);
});
