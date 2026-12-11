
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { nanoid } from "nanoid";

// Upload folder path
const UPLOADS_DIR = fileURLToPath(
  new URL("../uploads/", import.meta.url)
);

// Allowed image types
const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_SIZE = 3 * 1024 * 1024;

// Multer configuration
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES[file.mimetype]) {
      const error = new Error("Only JPEG, PNG, and WebP images are allowed");
      error.statusCode = 400;
      return cb(error);
    }

    cb(null, true);
  },
});

// Upload image
export const uploadImage = async (file) => {
  if (!file) return "";

  // Validate image
  if (!ALLOWED_TYPES[file.mimetype]) {
    const error = new Error("Only JPEG, PNG, and WebP images are allowed");
    error.statusCode = 400;
    throw error;
  }

  if (file.size > MAX_SIZE) {
    const error = new Error("Image must be 3 MB or smaller");
    error.statusCode = 400;
    throw error;
  }

  // Check Cloudinary credentials
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "event-platform" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      );

      stream.end(file.buffer);
    });
  }

  // Save image locally if Cloudinary is not configured
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  const filename = `${nanoid(12)}${ALLOWED_TYPES[file.mimetype]}`;

  await fs.writeFile(
    path.join(UPLOADS_DIR, filename),
    file.buffer
  );

  const serverUrl =
    process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;

  return `${serverUrl}/uploads/${filename}`;
};
