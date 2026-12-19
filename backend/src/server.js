import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes.js";
import questionRoutes from "./routes/question.routes.js";
import carRoutes from "./routes/car.routes.js";
import { validateEnvironment } from "./config/validateEnv.js";

validateEnvironment();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const configuredOrigins = process.env.CORS_ORIGIN
  ?.split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin: configuredOrigins?.length ? configuredOrigins : "*",
}));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SmartCar Backend is running",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/cars", carRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Central error handler: do not expose stack traces or database details to clients.
app.use((error, req, res, next) => {
  console.error("Unhandled API error:", error);
  if (res.headersSent) return next(error);

  // Malformed JSON body -> 400 instead of 500
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON in request body",
    });
  }

  // Body larger than the configured limit -> 413
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`SmartCar Backend running on port ${PORT}`);
});

export default app;
