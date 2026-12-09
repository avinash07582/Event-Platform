import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import publicRoutes from "./routes/publicRoute.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
app.set("etag", false);

// 1. Enable CORS with credentials so the browser sends httpOnly cookies
app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((url) => url.trim()),
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// 2. Serve locally uploaded images when Cloudinary is not configured
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 3. Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// 4. API routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/public", publicRoutes);

// 5. Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// 6. Final error handler (returns { message: "Something went wrong" } for unexpected errors)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "Image must be 3 MB or smaller" });
    }
    return res.status(400).json({ message: "Invalid file upload" });
  }

  if (err.statusCode === 400) {
    return res.status(400).json({ message: err.message });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({ message: "Something went wrong" });
});

// 7. Connect to MongoDB and start listening
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
