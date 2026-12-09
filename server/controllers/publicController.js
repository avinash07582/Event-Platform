import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { sendConfirmationEmail } from "../utils/email.js";

const clean = (text) => String(text || "").replace(/<[^>]*>/g, "").trim();

// Works out if people can register right now. Done on the server so it cannot be faked.
const getRegistrationState = (event) => {
  const now = new Date();
  const seatsRemaining = event.maxRegistrations - event.totalRegistered;
  const allCategoriesFull = event.ticketCategories.every((t) => t.seatsLeft <= 0);

  if (event.status === "closed") return "closed";
  if (seatsRemaining <= 0 || allCategoriesFull) return "sold_out";
  if (event.registrationStart && now < event.registrationStart) return "not_started";
  if (event.registrationEnd && now > event.registrationEnd) return "ended";
  return "open";
};

// GET /api/public/events/:slug  (no login)
export const getPublicEvent = async (req, res) => {
  try {
    // 1. Find the event. Drafts and cancelled events are hidden.
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event || (event.status !== "published" && event.status !== "closed")) {
      return res.status(404).json({ message: "Event not found" });
    }

    // 2. Send ONLY public fields (never org or anything internal)
    res.json({
      event: {
        title: event.title,
        slug: event.slug,
        description: event.description,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        mode: event.mode,
        venue: event.venue,
        contactEmail: event.contactEmail,
        contactPhone: event.contactPhone,
        banner: event.banner,
        logo: event.logo,
        status: event.status,
        primaryColor: event.primaryColor,
        fontFamily: event.fontFamily,
        heroTitle: event.heroTitle,
        heroSubtitle: event.heroSubtitle,
        sections: event.sections
          .filter((s) => s.enabled)
          .map((s) => ({ sectionType: s.sectionType, title: s.title, enabled: true, content: s.content })),
        formFields: event.formFields.map((f) => ({ label: f.label, key: f.key, fieldType: f.fieldType, required: f.required, options: f.options })),
        ticketCategories: event.ticketCategories.map((t) => ({ name: t.name, seatsLeft: t.seatsLeft })),
        registrationStart: event.registrationStart,
        registrationEnd: event.registrationEnd,
        maxRegistrations: event.maxRegistrations,
        totalRegistered: event.totalRegistered,
        seatsRemaining: event.maxRegistrations - event.totalRegistered,
        registrationState: getRegistrationState(event),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load event" });
  }
};
// Makes an ID like REG-7K2M9QXA
const makeRegistrationId = () => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "REG-";
  for (let i = 0; i < 8; i++) {
    id += letters[Math.floor(Math.random() * letters.length)];
  }
  return id;
};

// POST /api/public/events/:slug/register  (no login)
export const registerForEvent = async (req, res) => {
  try {
    const ticketCategoryName = clean(req.body.ticketCategoryName);
    const body = req.body.answers || {};

    // 1. Find the event. It must be published.
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event || event.status !== "published") {
      return res.status(400).json({ message: "Registrations are not open for this event" });
    }

    // 2. Check the date window
    const now = new Date();
    if ((event.registrationStart && now < event.registrationStart) || (event.registrationEnd && now > event.registrationEnd)) {
      return res.status(400).json({ message: "Registration is not open right now" });
    }

    // 3. Check the ticket category exists
    if (!event.ticketCategories.some((t) => t.name === ticketCategoryName)) {
      return res.status(400).json({ message: "Please choose a valid ticket category" });
    }

    // 4. Check every answer against the form fields
    const answers = {};
    for (const f of event.formFields) {
      const raw = body[f.key];

      if (f.fieldType === "checkbox") {
        const list = Array.isArray(raw) ? raw.map(clean) : [];
        if (f.required && list.length === 0) return res.status(400).json({ message: f.label + " is required" });
        if (list.some((v) => !f.options.includes(v))) return res.status(400).json({ message: f.label + " has an invalid choice" });
        answers[f.key] = list;
        continue;
      }

      const value = clean(raw);
      if (!value) {
        if (f.required) return res.status(400).json({ message: f.label + " is required" });
        answers[f.key] = "";
        continue;
      }
      if (value.length > 2000) return res.status(400).json({ message: f.label + " is too long" });
      if (f.fieldType === "email" && !/^\S+@\S+\.\S+$/.test(value)) return res.status(400).json({ message: f.label + " must be a valid email" });
      if (f.fieldType === "phone" && !/^\d{10,15}$/.test(value)) return res.status(400).json({ message: f.label + " must be 10 to 15 digits" });
      if (f.fieldType === "number" && isNaN(Number(value))) return res.status(400).json({ message: f.label + " must be a number" });
      if (f.fieldType === "date" && isNaN(new Date(value))) return res.status(400).json({ message: f.label + " must be a valid date" });
      if ((f.fieldType === "dropdown" || f.fieldType === "radio") && !f.options.includes(value)) {
        return res.status(400).json({ message: f.label + " has an invalid choice" });
      }
      answers[f.key] = value;
    }

    const name = answers.name || "";
    const email = (answers.email || "").toLowerCase();
    const phone = answers.phone || "";

    // 5. Same email cannot register twice for one event
    const already = await Registration.findOne({ event: event._id, email });
    if (already) {
      return res.status(409).json({ message: "This email is already registered" });
    }

    // 6. Reserve a seat. ONE atomic update: it only subtracts if seats are still left,
    //    so two people can never take the last seat together.
    const reserved = await Event.findOneAndUpdate(
      {
        _id: event._id,
        status: "published",
        $expr: { $lt: ["$totalRegistered", "$maxRegistrations"] },
        ticketCategories: { $elemMatch: { name: ticketCategoryName, seatsLeft: { $gt: 0 } } },
      },
      { $inc: { totalRegistered: 1, "ticketCategories.$.seatsLeft": -1 } }
    );
    if (!reserved) {
      return res.status(409).json({ message: "Sorry, seats are no longer available" });
    }

    // 7. Save the registration. If this fails, give the seat back.
    const registrationId = makeRegistrationId();
    try {
      await Registration.create({ event: event._id, registrationId, ticketCategoryName, answers, name, email, phone });
    } catch (saveError) {
      await Event.updateOne(
        { _id: event._id, "ticketCategories.name": ticketCategoryName },
        { $inc: { totalRegistered: -1, "ticketCategories.$.seatsLeft": 1 } }
      );
      return res.status(500).json({ message: "Registration failed, please try again" });
    }

    // 8. Send the email without waiting. If it fails, the registration is still fine.
    sendConfirmationEmail({ to: email, name, event, registrationId, ticketCategoryName }).catch((err) =>
      console.log("Email failed:", err.message)
    );

    res.status(201).json({ registrationId });
  } catch (error) {
    res.status(500).json({ message: "Registration failed" });
  }
};

// GET /api/public/registrations/:registrationId  (no login)
// Returns only safe info (no email or phone) for the confirmation page
export const getRegistrationInfo = async (req, res) => {
  try {
    const reg = await Registration.findOne({ registrationId: req.params.registrationId }).populate(
      "event",
      "title date startTime venue"
    );
    if (!reg) return res.status(404).json({ message: "Registration not found" });

    res.json({
      registration: {
        registrationId: reg.registrationId,
        name: reg.name,
        ticketCategoryName: reg.ticketCategoryName,
        event: reg.event,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load registration" });
  }
};