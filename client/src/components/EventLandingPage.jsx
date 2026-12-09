// Draws the event page. Used for the preview AND the public page.
export default function EventLandingPage({ event, children }) {
  const color = event.primaryColor || "#4f46e5";
  const font = event.fontFamily || "Inter";

  // Show only enabled sections, in array order
  const sections = (event.sections || []).filter((s) => s.enabled);

  return (
    <div className="bg-white text-slate-800" style={{ fontFamily: `"${font}", sans-serif` }}>
      {/* Hero */}
      <header style={{ backgroundColor: color }}>
        {event.banner && <img src={event.banner} alt="" className="h-56 w-full object-cover sm:h-72" />}
        <div className="mx-auto max-w-3xl px-4 py-8 text-white">
          {event.logo && <img src={event.logo} alt="" className="mb-3 h-14 w-14 rounded bg-white object-cover" />}
          <h1 className="text-3xl font-bold">{event.heroTitle || event.title}</h1>
          {event.heroSubtitle && <p className="mt-2 text-lg">{event.heroSubtitle}</p>}
          <p className="mt-4 text-sm">
            {event.date && new Date(event.date).toLocaleDateString()} · {event.startTime} to {event.endTime} ·{" "}
            {event.venue}
            <span className="ml-2 rounded bg-white px-2 py-0.5 text-xs font-semibold" style={{ color }}>
              {event.mode === "online" ? "Online" : "Offline"}
            </span>
          </p>
        </div>
      </header>

      {/* Sections */}
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        {event.description && <p className="whitespace-pre-line">{event.description}</p>}

        {sections.map((s, index) => (
          <section key={index}>
            <h2 className="mb-2 text-xl font-bold" style={{ color }}>{s.title}</h2>
            {typeof s.content === "string" && s.content ? (
              <p className="whitespace-pre-line">{s.content}</p>
            ) : (
              <p className="text-sm text-slate-400">Nothing added yet.</p>
            )}
          </section>
        ))}
      </main>

      {/* Registration area is passed in from outside */}
      <div className="mx-auto max-w-3xl px-4 pb-12">{children}</div>
    </div>
  );
}