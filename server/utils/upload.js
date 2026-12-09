import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, "..", "uploads");

const ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

/**
 * Multer middleware using memory storage for image uploads (max 3 MB, JPEG/PNG/WebP).
 */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      const error = new Error("Only JPEG, PNG, and WebP images are allowed");
      error.statusCode = 400;
      return cb(error);
    }
    cb(null, true);
  },
});

/**
 * Validate and upload an image file to Cloudinary, or save locally under /server/uploads.
 * Returns the public image URL.
 */
export const uploadImage = async (file) => {
  // 1. Return empty string if no file was provided
  if (!file) {
    return "";
  }

  // 2. Validate file type and file size (up to 3 MB)
  if (!ALLOWED_MIME_TYPES[file.mimetype]) {
    const error = new Error("Only JPEG, PNG, and WebP images are allowed");
    error.statusCode = 400;
    throw error;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const error = new Error("Image must be 3 MB or smaller");
    error.statusCode = 400;
    throw error;
  }

  // 3. Upload to Cloudinary if all Cloudinary env vars are set
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "event-platform" },
        (error, result) => {
          if (error) {
            return reject(error);
          }
          resolve(result.secure_url);
        }
      );
      stream.end(file.buffer);
    });
  }

  // 4. Development fallback: save to /server/uploads and return the local URL
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const ext = ALLOWED_MIME_TYPES[file.mimetype];
  const filename = `${nanoid(12)}${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  await fs.writeFile(filePath, file.buffer);

  const port = process.env.PORT || 5000;
  const serverUrl = process.env.SERVER_URL || `http://localhost:${port}`;
  return `${serverUrl}/uploads/${filename}`;
};
