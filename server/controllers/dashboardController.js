import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

/**
 * GET /api/dashboard
 * Return summary stats, upcoming/past events, and recent registrations for req.user.
 */
export const getDashboard = async (req, res) => {
  try {
    // 1. Load the logged-in organization's events to compute summary counts and IDs
    const orgEvents = await Event.find({ org: req.user._id }).select(
      "_id status totalRegistered"
    );

    const totalEvents = orgEvents.length;
    let activeEvents = 0;
    let totalRegistrations = 0;
    const eventIds = [];

    for (const event of orgEvents) {
      eventIds.push(event._id);
      if (event.status === "published") {
        activeEvents += 1;
      }
      totalRegistrations += event.totalRegistered || 0;
    }

    // 2. Use start of today so events happening today appear in upcomingEvents
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 3. Fetch up to 5 upcoming events (date >= today, earliest first)
    const upcomingEvents = await Event.find({
      org: req.user._id,
      date: { $gte: today },
    })
      .sort({ date: 1 })
      .limit(5);

    // 4. Fetch up to 5 past events (date < today, most recent first)
    const pastEvents = await Event.find({
      org: req.user._id,
      date: { $lt: today },
    })
      .sort({ date: -1 })
      .limit(5);

    // 5. Fetch the last 10 registrations across the organization's events
    let recentRegistrations = [];
    if (eventIds.length > 0) {
      recentRegistrations = await Registration.find({
        event: { $in: eventIds },
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("event", "title");
    }

    // 6. Return the dashboard payload
    return res.status(200).json({
      totalEvents,
      activeEvents,
      totalRegistrations,
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return res.status(500).json({ message: "Failed to load dashboard" });
  }
};
