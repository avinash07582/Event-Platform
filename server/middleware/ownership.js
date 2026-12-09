import mongoose from "mongoose";
import Event from "../models/Event.js";

/**
 * Load an event only if it belongs to req.user._id.
 * Returns 404 for invalid IDs or unowned events so existence is not leaked.
 */
export const loadOwnEvent = async (req, res, next) => {
  try {
    // 1. Read eventId from route params and verify it is a valid ObjectId
    const { eventId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(404).json({ message: "Event not found" });
    }

    // 2. Find the event owned by the logged-in organization
    const event = await Event.findOne({ _id: eventId, org: req.user._id });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // 3. Attach the event to req.event and continue
    req.event = event;
    next();
  } catch (error) {
    console.error("Ownership middleware error:", error);
    return res.status(500).json({ message: "Failed to load event" });
  }
};
