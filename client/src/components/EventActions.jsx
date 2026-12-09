import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { changeStatus, deleteEvent } from "../api/events";

export default function EventActions({ event, setEvent }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const publicUrl = window.location.origin + "/event/" + event.slug;

  // Change the status. Ask first if a question is given.
  const doAction = async (action, question) => {
    if (question && !window.confirm(question)) return;
    setError("");
    try {
      const res = await changeStatus(event._id, action);
      setEvent(res.data.event);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this event and all its registrations? This cannot be undone.")) return;
    try {
      await deleteEvent(event._id);
      navigate("/events");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buttonClass = "rounded border px-3 py-1 text-sm";

  return (
    <div className="space-y-3 rounded border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{event.title}</h1>
        <span className="rounded bg-slate-100 px-3 py-1 text-sm font-semibold">{event.status}</span>
      </div>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      {/* Edit links */}
      <div className="flex flex-wrap gap-2">
        <Link to={"/events/" + event._id + "/edit"} className={buttonClass}>Edit details</Link>
        <Link to={"/events/" + event._id + "/landing-page"} className={buttonClass}>Edit landing page</Link>
        <Link to={"/events/" + event._id + "/form"} className={buttonClass}>Edit form</Link>
        <Link to={"/events/" + event._id + "/tickets"} className={buttonClass}>Edit tickets</Link>
      </div>

      {/* Status buttons */}
      <div className="flex flex-wrap gap-2">
        {event.status === "draft" && <button onClick={() => doAction("publish")} className="rounded bg-green-600 px-3 py-1 text-sm text-white">Publish</button>}
        {event.status === "published" && <button onClick={() => doAction("unpublish", "Hide this event from the public?")} className={buttonClass}>Unpublish</button>}
        {event.status === "published" && <button onClick={() => doAction("close", "Stop new registrations?")} className={buttonClass}>Close registrations</button>}
        {event.status === "closed" && <button onClick={() => doAction("reopen")} className={buttonClass}>Reopen registrations</button>}
        {event.status !== "cancelled" && <button onClick={() => doAction("cancel", "Cancel this event? It will be hidden.")} className={buttonClass}>Cancel event</button>}
        <button onClick={handleDelete} className="rounded bg-red-600 px-3 py-1 text-sm text-white">Delete</button>
      </div>

      {/* Public link */}
      {(event.status === "published" || event.status === "closed") && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="break-all text-slate-600">{publicUrl}</span>
          <button onClick={copyLink} className={buttonClass}>{copied ? "Copied!" : "Copy link"}</button>
          <a href={publicUrl} target="_blank" rel="noreferrer" className={buttonClass}>View public page</a>
        </div>
      )}
    </div>
  );
}