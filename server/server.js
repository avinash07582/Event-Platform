import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import publicRoutes from "./routes/publicRoute.js";

dotenv.config(); // .env file ki values load karta hai

const app = express();
const PORT = process.env.PORT || 5000;

// Frontend ka address. Kai address ho toh comma se alag karke likh sakte ho.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

// 1. Middlewares (har request pehle yahin se guzarti hai)
app.set("etag", false); // API ke jawab browser cache na kare
app.use(cors({ origin: allowedOrigins, credentials: true })); // credentials: cookie bhejne ke liye
app.use(express.json()); // JSON body padhne ke liye
app.use(cookieParser()); // cookie padhne ke liye (req.cookies)

// 2. Upload ki hui images browser mein dikhane ke liye
app.use("/uploads", express.static("uploads"));

// 3. Routes
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/public", publicRoutes);

// 4. Koi route match na ho toh
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// 5. Error handler (kahin bhi error aaye toh yahin aata hai)
app.use((err, req, res, next) => {
  // Image bahut badi ya galat upload
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "Image must be 3 MB or smaller" : "Invalid file upload";
    return res.status(400).json({ message });
  }

  // Hamare apne 400 errors (jaise galat image type)
  if (err.statusCode === 400) {
    return res.status(400).json({ message: err.message });
  }

  // Baaki sab: asli error sirf server ke log mein, user ko simple message
  console.error("Unhandled server error:", err);
  res.status(500).json({ message: "Something went wrong" });
});

// 6. Pehle database connect, phir server shuru
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();