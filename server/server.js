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

dotenv.config(); 

const app = express();
const PORT = process.env.PORT || 5000;


const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

app.set("etag", false); 
app.use(cors({ origin: allowedOrigins, credentials: true })); 
app.use(express.json()); 
app.use(cookieParser()); 


app.use("/uploads", express.static("uploads"));


app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/public", publicRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  // Image bahut badi ya galat upload
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "Image must be 3 MB or smaller" : "Invalid file upload";
    return res.status(400).json({ message });
  }


  if (err.statusCode === 400) {
    return res.status(400).json({ message: err.message });
  }

  
  console.error("Unhandled server error:", err);
  res.status(500).json({ message: "Something went wrong" });
});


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