import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import questionRoutes from "./routes/question.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    console.log("ROOT ROUTE WAS CALLED!");

    res.status(200).send("HELLO! MY BACKEND IS WORKING!");
});

// 1. Root route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Backend is running"
    });
});

// 2. API routes
app.use("/api/auth", authRoutes);
app.use("/api/questions", questionRoutes);

// 3. 404 handler (MUST be last)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});