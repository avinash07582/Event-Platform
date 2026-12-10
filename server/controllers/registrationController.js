
import Registration from "../models/Registration.js";

// Build filter for participants
const buildFilter = (req) => {
  const { search, ticketCategory, from, to } = req.query;

  const filter = { event: req.event._id };

  if (search) {
    const regex = new RegExp(
      String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
    ];
  }

  if (ticketCategory) {
    filter.ticketCategoryName = ticketCategory;
  }

  if (from || to) {
    filter.createdAt = {};

    if (from) {
      filter.createdAt.$gte = new Date(from);
    }

    if (to) {
      const endDate = new Date(to);
      endDate.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endDate;
    }
  }

  return filter;
};

// Validate date filters
const checkDates = (req) => {
  const { from, to } = req.query;

  if (
    (from && isNaN(new Date(from).getTime())) ||
    (to && isNaN(new Date(to).getTime()))
  ) {
    return "Enter valid dates";
  }

  return null;
};

// Get event statistics
export const getStats = async (req, res) => {
  try {
    const event = req.event;

    res.json({
      totalRegistrations: event.totalRegistered,
      seatsRemaining: event.maxRegistrations - event.totalRegistered,
      perCategory: event.ticketCategories.map((ticket) => ({
        name: ticket.name,
        quantity: ticket.quantity,
        registered: ticket.quantity - ticket.seatsLeft,
        seatsLeft: ticket.seatsLeft,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load stats" });
  }
};

// Get participants
export const getRegistrations = async (req, res) => {
  try {
    const dateError = checkDates(req);

    if (dateError) {
      return res.status(400).json({ message: dateError });
    }

    const items = await Registration.find(buildFilter(req))
      .sort({ createdAt: -1 });

    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: "Failed to load participants" });
  }
};

// CSV cell formatting
const csvCell = (value) => {
  let text = Array.isArray(value)
    ? value.join(", ")
    : String(value ?? "");

  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return '"' + text.replace(/"/g, '""') + '"';
};

// Export participants
export const exportRegistrations = async (req, res) => {
  try {
    const dateError = checkDates(req);

    if (dateError) {
      return res.status(400).json({ message: dateError });
    }

    const event = req.event;

    const registrations = await Registration.find(buildFilter(req))
      .sort({ createdAt: -1 });

    const extraFields = event.formFields.filter(
      (field) => !["name", "email", "phone"].includes(field.key)
    );

    const headers = [
      "Registration ID",
      "Name",
      "Email",
      "Phone",
      "Ticket Category",
      "Registered At",
      ...extraFields.map((field) => field.label),
    ];

    const rows = [headers.map(csvCell).join(",")];

    registrations.forEach((registration) => {
      const row = [
        registration.registrationId,
        registration.name,
        registration.email,
        registration.phone,
        registration.ticketCategoryName,
        registration.createdAt.toISOString(),
        ...extraFields.map(
          (field) => registration.answers?.[field.key] || ""
        ),
      ];

      rows.push(row.map(csvCell).join(","));
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${event.slug}-participants.csv"`
    );

    res.send(rows.join("\r\n"));
  } catch (error) {
    res.status(500).json({ message: "Failed to export" });
  }
};

// Get single participant details
export const getRegistrationDetails = async (req, res) => {
  try {
    const { regId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(regId)) {
      return res.status(404).json({ message: "Registration not found" });
    }

    const registration = await Registration.findOne({
      _id: regId,
      event: req.event._id,
    });

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    res.json({ registration });
  } catch (error) {
    res.status(500).json({ message: "Failed to load registration" });
  }
};
