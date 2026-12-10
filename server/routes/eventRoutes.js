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
import {
  changeStatus,
  deleteEvent,
  saveFormFields,
  saveLandingPage,
  saveTickets,
} from "../controllers/eventSettingsController.js";
import {
  getStats,
  getRegistrations,
  exportRegistrations,
  getRegistrationDetails,
} from "../controllers/registrationController.js";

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
  uploadEventImages,
);

router.put("/:eventId/landing-page", protect, loadOwnEvent, saveLandingPage);
router.put("/:eventId/form-fields", protect, loadOwnEvent, saveFormFields);
router.put("/:eventId/tickets", protect, loadOwnEvent, saveTickets);
router.put("/:eventId/status", protect, loadOwnEvent, changeStatus);
router.delete("/:eventId", protect, loadOwnEvent, deleteEvent);

router.get("/:eventId/stats", protect ,loadOwnEvent, getStats);

router.get("/:eventId/registrations", protect,loadOwnEvent, getRegistrations);

// Export route
router.get("/:eventId/registrations/export",protect, loadOwnEvent, exportRegistrations);

// Registration details route
router.get(
  "/:eventId/registrations/:regId",protect,
  loadOwnEvent,
  getRegistrationDetails,
);

export default router;
