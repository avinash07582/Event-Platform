
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getEvent,
  saveLandingPage,
  uploadEventImages,
} from "../api/events";
import EventLandingPage from "../components/EventLandingPage";

const fonts = ["Inter", "Poppins", "Roboto", "Merriweather", "Montserrat"];

const sectionNames = {
  about: "About the Event",
  schedule: "Event Schedule",
  speakers: "Speakers and Guests",
  sponsors: "Sponsors",
  venue: "Venue Details",
  faqs: "FAQs",
  contact: "Contact Information",
};

const hints = {
  about: "Tell visitors what this event is about",
  schedule: "10:00 AM - Welcome\n11:00 AM - Keynote",
  speakers: "Name - Role\nName - Role",
  sponsors: "Sponsor 1\nSponsor 2",
  venue: "Address, parking, how to reach",
  faqs: "Q: Is it free?\nA: Yes",
  contact: "Email, phone, website",
};

const inputClass = "w-full rounded border px-3 py-2 text-sm";

export default function LandingPageBuilder() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [page, setPage] = useState(null);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // 1. Load the event
  useEffect(() => {
    getEvent(id)
      .then((e) => {
        setEvent(e);

        setPage({
          primaryColor: e.primaryColor || "#4f46e5",
          fontFamily: e.fontFamily || "Inter",
          heroTitle: e.heroTitle || "",
          heroSubtitle: e.heroSubtitle || "",
          sections: (e.sections || []).map((s) => ({
            sectionType: s.sectionType,
            title: s.title || "",
            enabled: s.enabled,
            content: typeof s.content === "string" ? s.content : "",
          })),
        });
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load event");
      });
  }, [id]);

  if (!page && error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  if (!page) {
    return <p className="p-6">Loading...</p>;
  }

  // 2. Change page appearance
  const changePage = (changes) => {
    setPage({ ...page, ...changes });
  };

  // 3. Change section details
  const changeSection = (index, changes) => {
    const sections = page.sections.map((s, i) =>
      i === index ? { ...s, ...changes } : s
    );

    changePage({ sections });
  };

  // 4. Move section up or down
  const moveSection = (index, direction) => {
    const sections = [...page.sections];
    const other = index + direction;

    [sections[index], sections[other]] = [
      sections[other],
      sections[index],
    ];

    changePage({ sections });
  };

  // 5. Remove section
  const removeSection = (index) => {
    if (!window.confirm("Remove this section?")) return;

    changePage({
      sections: page.sections.filter((_, i) => i !== index),
    });
  };

  // 6. Add section
  const addSection = (type) => {
    if (!type) return;

    const newSection = {
      sectionType: type,
      title: sectionNames[type],
      enabled: true,
      content: "",
    };

    changePage({
      sections: [...page.sections, newSection],
    });
  };

  // 7. Find sections that are not added yet
  const missingTypes = Object.keys(sectionNames).filter(
    (type) => !page.sections.some((s) => s.sectionType === type)
  );

  // 8. Upload banner image
  const handleBanner = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setError("");

    try {
      const data = new FormData();
      data.append("banner", file);

      const updated = await uploadEventImages(id, data);

      setEvent({ ...event, banner: updated.banner });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload banner");
    }
  };

  // 9. Save landing page
  const handleSave = async () => {
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await saveLandingPage(id, page);
      setMessage("Saved!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    }

    setSaving(false);
  };

  // 10. Show preview
  if (preview) {
    return (
      <div>
        <div className="bg-yellow-100 p-2 text-center text-sm">
          Preview (not saved yet)

          <button
            onClick={() => setPreview(false)}
            className="ml-2 rounded bg-slate-800 px-3 py-1 text-white"
          >
            Back to editor
          </button>
        </div>

        <EventLandingPage event={{ ...event, ...page }} />
      </div>
    );
  }

  // 11. Landing page editor
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Landing Page</h1>

        <Link
          to={"/events/" + id + "/manage"}
          className="text-sm text-indigo-600"
        >
          Back to event
        </Link>
      </div>

      {error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded bg-green-50 p-2 text-sm text-green-700">
          {message}
        </p>
      )}

      {/* Appearance */}
      <div className="space-y-3 rounded border bg-white p-4">
        <h2 className="font-semibold">Appearance</h2>

        <div className="flex gap-3">
          <div>
            <label className="text-sm">Main color</label>

            <input
              type="color"
              value={page.primaryColor}
              onChange={(e) =>
                changePage({ primaryColor: e.target.value })
              }
              className="block h-10 w-16"
            />
          </div>

          <div className="flex-1">
            <label className="text-sm">Font</label>

            <select
              value={page.fontFamily}
              onChange={(e) =>
                changePage({ fontFamily: e.target.value })
              }
              className={inputClass}
            >
              {fonts.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
            </select>
          </div>
        </div>

        <input
          placeholder="Main heading (leave empty to use the event name)"
          value={page.heroTitle}
          onChange={(e) =>
            changePage({ heroTitle: e.target.value })
          }
          className={inputClass}
        />

        <input
          placeholder="Sub heading"
          value={page.heroSubtitle}
          onChange={(e) =>
            changePage({ heroSubtitle: e.target.value })
          }
          className={inputClass}
        />

        <div>
          <label className="text-sm">Banner image</label>

          <input
            type="file"
            accept="image/*"
            onChange={handleBanner}
            className="block w-full text-sm"
          />

          {event.banner && (
            <img
              src={event.banner}
              alt="Banner"
              className="mt-2 h-24 rounded"
            />
          )}
        </div>
      </div>

      {/* Sections */}
      {page.sections.map((s, index) => (
        <div
          key={index}
          className="space-y-2 rounded border bg-white p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={s.title}
              onChange={(e) =>
                changeSection(index, { title: e.target.value })
              }
              className="flex-1 rounded border px-3 py-1 text-sm font-semibold"
            />

            <label className="text-sm">
              <input
                type="checkbox"
                checked={s.enabled}
                onChange={(e) =>
                  changeSection(index, { enabled: e.target.checked })
                }
              />{" "}
              Show
            </label>

            <button
              onClick={() => moveSection(index, -1)}
              disabled={index === 0}
              className="rounded border px-2 py-1 text-sm disabled:opacity-40"
            >
              Up
            </button>

            <button
              onClick={() => moveSection(index, 1)}
              disabled={index === page.sections.length - 1}
              className="rounded border px-2 py-1 text-sm disabled:opacity-40"
            >
              Down
            </button>

            <button
              onClick={() => removeSection(index)}
              className="rounded bg-red-500 px-2 py-1 text-sm text-white"
            >
              Remove
            </button>
          </div>

          <textarea
            rows={4}
            placeholder={hints[s.sectionType]}
            value={s.content}
            onChange={(e) =>
              changeSection(index, { content: e.target.value })
            }
            className={inputClass}
          />
        </div>
      ))}

      {page.sections.length === 0 && (
        <p className="text-sm text-slate-500">
          No sections. Add one below.
        </p>
      )}

      {/* Add section */}
      {missingTypes.length > 0 && (
        <select
          value=""
          onChange={(e) => addSection(e.target.value)}
          className={inputClass}
        >
          <option value="">+ Add a section...</option>

          {missingTypes.map((type) => (
            <option key={type} value={type}>
              {sectionNames[type]}
            </option>
          ))}
        </select>
      )}

      {/* Preview and Save */}
      <div className="flex gap-3">
        <button
          onClick={() => setPreview(true)}
          className="rounded border px-4 py-2 text-sm"
        >
          Preview
        </button>

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </main>
  );
}
