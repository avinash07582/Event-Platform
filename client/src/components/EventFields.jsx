const CATEGORIES = [
  "Conference",
  "Workshop",
  "Hackathon",
  "Seminar",
  "Cultural",
  "Sports",
  "Meetup",
  "Other",
];

export default function EventFields({
  values,
  onChange,
  step = "all",
  bannerPreview = "",
  logoPreview = "",
  onBannerChange,
  onLogoChange,
}) {
  const showStep1 = step === "all" || step === 1;
  const showStep2 = step === "all" || step === 2;
  const showStep3 = step === "all" || step === 3;
  const showStep4 = step === "all" || step === 4;

  const activeBanner = bannerPreview || values.banner || "";
  const activeLogo = logoPreview || values.logo || "";

  return (
    <div className="space-y-6">
      {showStep1 && (
        <section className="space-y-4">
          {step === "all" && (
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
              Basic Information
            </h2>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Event Name *
            </label>
            <input
              type="text"
              name="title"
              value={values.title}
              onChange={onChange}
              placeholder="TechFest 2027"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              rows={4}
              name="description"
              value={values.description}
              onChange={onChange}
              placeholder="Describe what attendees can expect at your event..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              name="category"
              value={values.category}
              onChange={onChange}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {showStep2 && (
        <section className="space-y-4">
          {step === "all" && (
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
              Schedule &amp; Venue
            </h2>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Date *
              </label>
              <input
                type="date"
                name="date"
                value={values.date}
                onChange={onChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Start Time *
              </label>
              <input
                type="time"
                name="startTime"
                value={values.startTime}
                onChange={onChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                End Time *
              </label>
              <input
                type="time"
                name="endTime"
                value={values.endTime}
                onChange={onChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Event Mode *
            </label>
            <div className="mt-1.5 flex gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  value="offline"
                  checked={values.mode === "offline"}
                  onChange={onChange}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                Offline (In-person)
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  value="online"
                  checked={values.mode === "online"}
                  onChange={onChange}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                Online
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              {values.mode === "online" ? "Meeting Link *" : "Venue / Address *"}
            </label>
            <input
              type="text"
              name="venue"
              value={values.venue}
              onChange={onChange}
              placeholder={
                values.mode === "online"
                  ? "https://meet.google.com/..."
                  : "Main Auditorium, City Campus"
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </section>
      )}

      {showStep3 && (
        <section className="space-y-4">
          {step === "all" && (
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
              Organizer &amp; Contact Details
            </h2>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Organizer Name
            </label>
            <input
              type="text"
              name="organizerName"
              value={values.organizerName}
              onChange={onChange}
              placeholder="Jane Doe / Tech Club"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Contact Email
              </label>
              <input
                type="email"
                name="contactEmail"
                value={values.contactEmail}
                onChange={onChange}
                placeholder="contact@example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Contact Phone
              </label>
              <input
                type="tel"
                name="contactPhone"
                value={values.contactPhone}
                onChange={onChange}
                placeholder="9876543210"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </section>
      )}

      {showStep4 && (
        <section className="space-y-4">
          {step === "all" && (
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
              Media (Optional)
            </h2>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Event Banner (JPEG, PNG, or WebP, max 3 MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onBannerChange}
              className="mt-1 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {activeBanner && (
              <img
                src={activeBanner}
                alt="Event banner preview"
                className="mt-3 h-40 w-full rounded-lg object-cover border border-slate-200"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Event Logo (JPEG, PNG, or WebP, max 3 MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onLogoChange}
              className="mt-1 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {activeLogo && (
              <img
                src={activeLogo}
                alt="Event logo preview"
                className="mt-3 h-20 w-20 rounded-lg object-cover border border-slate-200"
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
