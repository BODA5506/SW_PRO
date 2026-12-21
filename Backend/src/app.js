
import express from "express";
import cors from "cors";
import helmet from "helmet";

// Routes
import authRoutes from "./routes/auth.routes.js";
import questionRoutes from "./routes/question.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import showroomRoutes from "./routes/showroom.routes.js";
import showroomCarRoutes from "./routes/showroomCar.routes.js";
import carRoutes from "./routes/car.routes.js";
import recommendationRoutes from "./routes/recommendation.routes.js";
import answerRoutes from "./routes/answer.routes.js";

const app = express();

// CORS configuration
const configuredOrigins = process.env.CORS_ORIGIN
  ?.split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

// Security middleware
app.use(helmet());

app.use(cors({
  origin: configuredOrigins?.length ? configuredOrigins : "*",
}));

// Parse JSON requests
app.use(express.json({ limit: "1mb" }));

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SmartCar Backend is running",
  });
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/answers", answerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/showrooms", showroomRoutes);
app.use("/api/showroom-cars", showroomCarRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/recommendations", recommendationRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Central Error Handler
app.use((error, req, res, next) => {
  console.error("Unhandled API error:", error);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

export default app;
