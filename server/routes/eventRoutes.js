import express from "express";
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  uploadEventImages,
} from "../controllers/eventController.js";
import { protect } from "../middleware/auth.js";
import { loadOwnEvent } from "../middleware/ownership.js";
import { upload } from "../utils/upload.js";
import { saveLandingPage } from "../controllers/eventSettingsController.js";

const router = express.Router();

router.post("/", protect, createEvent);
router.get("/", protect, getEvents);
router.get("/:eventId", protect, loadOwnEvent, getEventById);
router.put("/:eventId", protect, loadOwnEvent, updateEvent);
router.post(
  "/:eventId/images",
  protect,
  loadOwnEvent,
  upload.fields([
    { name: "banner", maxCount: 1 },
    { name: "logo", maxCount: 1 },
  ]),
  uploadEventImages
);


router.put("/:eventId/landing-page", protect,loadOwnEvent, saveLandingPage);

export default router;
