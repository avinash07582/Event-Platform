import Event from "../models/Event.js";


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