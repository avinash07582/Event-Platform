import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

// Remove HTML tags so nobody can inject scripts (XSS protection)
const clean = (text) => String(text || "").replace(/<[^>]*>/g, "").trim();

const allowedFonts = ["Inter", "Poppins", "Roboto", "Merriweather", "Montserrat"];
const allowedSections = ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"];

// PUT /api/events/:eventId/landing-page
export const saveLandingPage = async (req, res) => {
  try {
    const { primaryColor, fontFamily, heroTitle, heroSubtitle, sections } = req.body;

    // 1. Check the look settings
    if (!/^#[0-9a-fA-F]{6}$/.test(primaryColor || "")) {
      return res.status(400).json({ message: "Color must look like #4f46e5" });
    }
    if (!allowedFonts.includes(fontFamily)) {
      return res.status(400).json({ message: "Choose a font from the list" });
    }
    if (clean(heroTitle).length > 150) {
      return res.status(400).json({ message: "Heading must be 150 characters or less" });
    }
    if (clean(heroSubtitle).length > 300) {
      return res.status(400).json({ message: "Sub heading must be 300 characters or less" });
    }

    // 2. Check the sections list
    if (!Array.isArray(sections) || sections.length > 12) {
      return res.status(400).json({ message: "Sections must be a list of at most 12 items" });
    }

    const cleanSections = [];
    for (const s of sections) {
      if (!allowedSections.includes(s.sectionType)) {
        return res.status(400).json({ message: "Unknown section type" });
      }
      const title = clean(s.title);
      const content = clean(s.content);
      if (title.length > 100) {
        return res.status(400).json({ message: "Section title must be 100 characters or less" });
      }
      if (content.length > 3000) {
        return res.status(400).json({ message: "Section text must be 3000 characters or less" });
      }
      cleanSections.push({ sectionType: s.sectionType, title, enabled: !!s.enabled, content });
    }

    // 3. Save (the order of the array is the order on the page)
    const event = req.event;
    event.primaryColor = primaryColor;
    event.fontFamily = fontFamily;
    event.heroTitle = clean(heroTitle);
    event.heroSubtitle = clean(heroSubtitle);
    event.sections = cleanSections;
    await event.save();

    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: "Failed to save landing page" });
  }
};



const allowedFieldTypes = [
  "text",
  "textarea",
  "email",
  "phone",
  "number",
  "dropdown",
  "radio",
  "checkbox",
  "date",
];

// PUT /api/events/:eventId/form-fields
export const saveFormFields = async (req, res) => {
  try {
    const { formFields } = req.body;

    if (
      !Array.isArray(formFields) ||
      formFields.length === 0 ||
      formFields.length > 25
    ) {
      return res.status(400).json({ message: "Add between 1 and 25 fields" });
    }

    const cleaned = [];
    const usedKeys = [];

    for (const f of formFields) {
      const label = clean(f.label);

      if (!label || label.length > 80) {
        return res.status(400).json({
          message: "Every field needs a label (max 80 characters)",
        });
      }

      if (!allowedFieldTypes.includes(f.fieldType)) {
        return res.status(400).json({
          message: "Wrong field type for " + label,
        });
      }

      let options = [];

      if (["dropdown", "radio", "checkbox"].includes(f.fieldType)) {
        if (!Array.isArray(f.options)) {
          return res.status(400).json({
            message: '"' + label + '" needs at least 2 options',
          });
        }

        options = f.options.map(clean).filter((o) => o);

        if (options.length < 2) {
          return res.status(400).json({
            message: '"' + label + '" needs at least 2 options',
          });
        }

        if (new Set(options).size !== options.length) {
          return res.status(400).json({
            message: '"' + label + '" has repeated options',
          });
        }
      }

      let key = clean(f.key)
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "_");

      if (!key) {
        key =
          label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "") || "field";
      }

      const baseKey = key;
      let n = 2;

      while (usedKeys.includes(key)) {
        key = baseKey + "_" + n;
        n++;
      }

      usedKeys.push(key);

      cleaned.push({
        label,
        key,
        fieldType: f.fieldType,
        required: !!f.required,
        options,
      });
    }

    if (!usedKeys.includes("name") || !usedKeys.includes("email")) {
      return res.status(400).json({
        message: "Name and Email fields cannot be removed",
      });
    }

    const event = req.event;
    event.formFields = cleaned;

    await event.save();

    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: "Failed to save form" });
  }
};

export const saveTickets = async (req, res) => {
  try {
    const { ticketCategories, maxRegistrations, registrationStart, registrationEnd } = req.body;
    const event = req.event;

    // 1. Check the list of categories
    if (!Array.isArray(ticketCategories) || ticketCategories.length < 1 || ticketCategories.length > 10) {
      return res.status(400).json({ message: "Add between 1 and 10 ticket categories" });
    }
    const names = [];
    for (const t of ticketCategories) {
      const name = clean(t.name);
      const quantity = Number(t.quantity);
      if (!name) return res.status(400).json({ message: "Every category needs a name" });
      if (names.includes(name)) return res.status(400).json({ message: "Category names must be different" });
      if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).json({ message: "Quantity must be a whole number, 0 or more" });
      }
      names.push(name);
    }

    // 2. Check the limit and dates
    const max = Number(maxRegistrations);
    if (!Number.isInteger(max) || max < 1) {
      return res.status(400).json({ message: "Maximum registrations must be 1 or more" });
    }
    if (max < event.totalRegistered) {
      return res.status(400).json({ message: "Maximum cannot be less than the " + event.totalRegistered + " people already registered" });
    }
    const start = new Date(registrationStart);
    const end = new Date(registrationEnd);
    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ message: "Enter valid registration dates" });
    }
    if (end <= start) {
      return res.status(400).json({ message: "Registration end must be after the start" });
    }

    // 3. Count how many people already registered in each category
    const newList = [];
    for (const t of ticketCategories) {
      const name = clean(t.name);
      const quantity = Number(t.quantity);
      const registered = await Registration.countDocuments({ event: event._id, ticketCategoryName: name });
      if (quantity < registered) {
        return res.status(400).json({ message: '"' + name + '" already has ' + registered + " registrations" });
      }
      newList.push({ name, quantity, seatsLeft: quantity - registered });
    }

    // 4. A category that already has registrations cannot be removed or renamed
    for (const old of event.ticketCategories) {
      const count = await Registration.countDocuments({ event: event._id, ticketCategoryName: old.name });
      if (count > 0 && !names.includes(old.name)) {
        return res.status(400).json({ message: '"' + old.name + '" has registrations, so it cannot be removed or renamed' });
      }
    }

    // 5. Save
    event.ticketCategories = newList;
    event.maxRegistrations = max;
    event.registrationStart = start;
    event.registrationEnd = end;
    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: "Failed to save tickets" });
  }
};



// PUT /api/events/:eventId/status
export const changeStatus = async (req, res) => {
  try {
    const { action } = req.body;
    const event = req.event;

    if (action === "publish") {
      if (event.status !== "draft") return res.status(400).json({ message: "Only a draft can be published" });
      if (!event.title || !event.date) return res.status(400).json({ message: "Event needs a title and a date" });
      if (!event.sections.some((s) => s.enabled)) return res.status(400).json({ message: "Enable at least one landing page section" });
      if (event.ticketCategories.length === 0) return res.status(400).json({ message: "Add at least one ticket category" });
      event.status = "published";
    } else if (action === "unpublish") {
      if (event.status !== "published") return res.status(400).json({ message: "Only a published event can be unpublished" });
      event.status = "draft";
    } else if (action === "close") {
      if (event.status !== "published") return res.status(400).json({ message: "Only a published event can be closed" });
      event.status = "closed";
    } else if (action === "reopen") {
      if (event.status !== "closed") return res.status(400).json({ message: "Only a closed event can be reopened" });
      event.status = "published";
    } else if (action === "cancel") {
      if (event.status === "cancelled") return res.status(400).json({ message: "Event is already cancelled" });
      event.status = "cancelled";
    } else {
      return res.status(400).json({ message: "Unknown action" });
    }

    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: "Failed to change status" });
  }
};

// DELETE /api/events/:eventId
export const deleteEvent = async (req, res) => {
  try {
    // Delete the registrations first, then the event
    await Registration.deleteMany({ event: req.event._id });
    await req.event.deleteOne();
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete event" });
  }
};
