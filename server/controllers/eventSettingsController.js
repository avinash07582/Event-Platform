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