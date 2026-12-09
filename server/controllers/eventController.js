import slugify from "slugify";
import { nanoid } from "nanoid";
import Event from "../models/Event.js";
import { uploadImage } from "../utils/upload.js";

const VALID_STATUSES = ["draft", "published", "closed", "cancelled"];

/**
 * Validate and normalize basic event fields shared by create and update.
 * Returns { errorMessage } on failure or { data } on success.
 */
const validateBasicEventInput = (body) => {
  // 1. Read and trim all basic fields from req.body
  const {
    title: rawTitle = "",
    description: rawDescription = "",
    category: rawCategory = "",
    date: rawDate = "",
    startTime: rawStartTime = "",
    endTime: rawEndTime = "",
    mode: rawMode = "offline",
    venue: rawVenue = "",
    organizerName: rawOrganizerName = "",
    contactEmail: rawContactEmail = "",
    contactPhone: rawContactPhone = "",
  } = body;

  const title = String(rawTitle).trim();
  const description = String(rawDescription).trim();
  const category = String(rawCategory).trim();
  const startTime = String(rawStartTime).trim();
  const endTime = String(rawEndTime).trim();
  const mode = String(rawMode).trim();
  const venue = String(rawVenue).trim();
  const organizerName = String(rawOrganizerName).trim();
  const contactEmail = String(rawContactEmail).trim().toLowerCase();
  const contactPhone = String(rawContactPhone).trim();

  // 2. Check required fields and formats with plain if-checks
  if (title.length < 3) {
    return { errorMessage: "Title must be at least 3 characters" };
  }

  const parsedDate = rawDate ? new Date(rawDate) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return { errorMessage: "Please provide a valid event date" };
  }

  const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!timeRegex.test(startTime)) {
    return { errorMessage: "Start time must be in HH:MM format" };
  }

  if (!timeRegex.test(endTime)) {
    return { errorMessage: "End time must be in HH:MM format" };
  }

  if (endTime <= startTime) {
    return { errorMessage: "End time must be later than start time" };
  }

  if (mode !== "online" && mode !== "offline") {
    return { errorMessage: "Mode must be online or offline" };
  }

  if (!venue) {
    return { errorMessage: "Venue or meeting link is required" };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (contactEmail && !emailRegex.test(contactEmail)) {
    return { errorMessage: "Please enter a valid contact email" };
  }

  const phoneRegex = /^\d{10,15}$/;
  if (contactPhone && !phoneRegex.test(contactPhone)) {
    return { errorMessage: "Contact phone must be 10 to 15 digits" };
  }

  return {
    data: {
      title,
      description,
      category,
      date: parsedDate,
      startTime,
      endTime,
      mode,
      venue,
      organizerName,
      contactEmail,
      contactPhone,
    },
  };
};

/**
 * POST /api/events
 * Create a new draft event for req.user with default sections, formFields, and tickets.
 */
export const createEvent = async (req, res) => {
  try {
    // 1. Validate basic event fields from req.body
    const { errorMessage, data } = validateBasicEventInput(req.body);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    // 2. Generate a unique URL slug from the title
    let slug = slugify(data.title, { lower: true, strict: true });
    if (!slug) {
      slug = "event";
    }

    const existingSlug = await Event.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${nanoid(4)}`;
    }

    // 3. Create the event with required defaults
    const event = await Event.create({
      org: req.user._id,
      ...data,
      slug,
      maxRegistrations: 100,
      registrationStart: new Date(),
      registrationEnd: data.date,
      sections: [
        { sectionType: "about", title: "About the Event", enabled: true, content: {} },
        { sectionType: "schedule", title: "Event Schedule", enabled: true, content: {} },
        { sectionType: "speakers", title: "Speakers and Guests", enabled: true, content: {} },
        { sectionType: "sponsors", title: "Sponsors", enabled: true, content: {} },
        { sectionType: "venue", title: "Venue Details", enabled: true, content: {} },
        { sectionType: "faqs", title: "FAQs", enabled: true, content: {} },
        { sectionType: "contact", title: "Contact Information", enabled: true, content: {} },
      ],
      formFields: [
        { label: "Full Name", key: "name", fieldType: "text", required: true, options: [] },
        { label: "Email", key: "email", fieldType: "email", required: true, options: [] },
        { label: "Phone", key: "phone", fieldType: "phone", required: true, options: [] },
      ],
      ticketCategories: [{ name: "General", quantity: 100, seatsLeft: 100 }],
    });

    // 4. Return the created event
    return res.status(201).json({ event });
  } catch (error) {
    console.error("Create event error:", error);
    return res.status(500).json({ message: "Failed to create event" });
  }
};

/**
 * GET /api/events
 * List events belonging to req.user, newest first, with optional ?status= filter.
 */
export const getEvents = async (req, res) => {
  try {
    // 1. Scope query strictly to the logged-in organization
    const filter = { org: req.user._id };

    // 2. Apply optional status filter if provided
    const status = req.query.status ? String(req.query.status).trim() : "";
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      filter.status = status;
    }

    // 3. Fetch events newest first
    const events = await Event.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ events });
  } catch (error) {
    console.error("Get events error:", error);
    return res.status(500).json({ message: "Failed to fetch events" });
  }
};

/**
 * GET /api/events/:eventId
 * Return the event loaded and verified by loadOwnEvent.
 */
export const getEventById = async (req, res) => {
  try {
    // 1. Return req.event attached by loadOwnEvent middleware
    return res.status(200).json({ event: req.event });
  } catch (error) {
    console.error("Get event error:", error);
    return res.status(500).json({ message: "Failed to fetch event" });
  }
};

/**
 * PUT /api/events/:eventId
 * Update basic event details only (never slug, status, or org).
 */
export const updateEvent = async (req, res) => {
  try {
    // 1. Validate basic event fields from req.body
    const { errorMessage, data } = validateBasicEventInput(req.body);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    // 2. Update only the allowed basic fields on req.event
    req.event.title = data.title;
    req.event.description = data.description;
    req.event.category = data.category;
    req.event.date = data.date;
    req.event.startTime = data.startTime;
    req.event.endTime = data.endTime;
    req.event.mode = data.mode;
    req.event.venue = data.venue;
    req.event.organizerName = data.organizerName;
    req.event.contactEmail = data.contactEmail;
    req.event.contactPhone = data.contactPhone;

    // 3. Save and return the updated event
    await req.event.save();
    return res.status(200).json({ event: req.event });
  } catch (error) {
    console.error("Update event error:", error);
    return res.status(500).json({ message: "Failed to update event" });
  }
};

/**
 * POST /api/events/:eventId/images
 * Upload banner and/or logo files using uploadImage and save URLs on req.event.
 */
export const uploadEventImages = async (req, res) => {
  try {
    // 1. Read optional banner and logo files parsed by multer
    const bannerFile = req.files?.banner?.[0];
    const logoFile = req.files?.logo?.[0];

    // 2. Upload provided images and update URLs on req.event
    if (bannerFile) {
      req.event.banner = await uploadImage(bannerFile);
    }
    if (logoFile) {
      req.event.logo = await uploadImage(logoFile);
    }

    // 3. Save and return the updated event
    await req.event.save();
    return res.status(200).json({ event: req.event });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }
    console.error("Upload event images error:", error);
    return res.status(500).json({ message: "Failed to upload event images" });
  }
};
