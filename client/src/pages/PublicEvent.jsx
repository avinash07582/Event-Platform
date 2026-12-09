import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPublicEvent, registerForEvent } from "../api/public";
import EventLandingPage from "../components/EventLandingPage";
import DynamicForm from "../components/DynamicForm";

export default function PublicEvent() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [ticket, setTicket] = useState(""); // chosen ticket category name
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load the event (also used to refresh the seat counts after an error)
  const loadEvent = () => {
    getPublicEvent(slug)
      .then((res) => {
        const e = res.data.event;
        setEvent(e);
        // Keep the chosen ticket if it still has seats, otherwise pick the first with seats
        setTicket((prev) => {
          const stillOk = e.ticketCategories.find((t) => t.name === prev && t.seatsLeft > 0);
          if (stillOk) return prev;
          const first = e.ticketCategories.find((t) => t.seatsLeft > 0);
          return first ? first.name : "";
        });
      })
      .catch(() => setNotFound(true));
  };

  useEffect(() => {
    loadEvent();
  }, [slug]);

  const handleRegister = async (answers) => {
    setError("");
    if (!ticket) return setError("Please choose a ticket category");

    setLoading(true);
    try {
      const res = await registerForEvent(slug, { ticketCategoryName: ticket, answers });
      navigate("/event/" + slug + "/confirmation/" + res.data.registrationId);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      loadEvent(); // refresh the seat counts
    }
    setLoading(false);
  };

  if (notFound) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <p className="mt-2 text-slate-500">This event does not exist or is not public.</p>
      </div>
    );
  }
  if (!event) return <p className="p-10 text-center">Loading...</p>;

  const messages = {
    open: "Registrations are open",
    closed: "Registrations are closed",
    sold_out: "Sold out. No seats are left",
    not_started: "Registration opens on " + new Date(event.registrationStart).toLocaleString(),
    ended: "Registration ended on " + new Date(event.registrationEnd).toLocaleString(),
  };

  return (
    <EventLandingPage event={event}>
      <div className="rounded border p-5 shadow-sm" id="register">
        <h2 className="mb-2 text-xl font-bold">Register</h2>
        <p className="mb-1 font-medium">{messages[event.registrationState]}</p>
        <p className="mb-1 text-sm text-slate-600">Seats remaining: {Math.max(event.seatsRemaining, 0)}</p>
        <p className="mb-4 text-sm text-slate-600">
          Registration: {new Date(event.registrationStart).toLocaleString()} to {new Date(event.registrationEnd).toLocaleString()}
        </p>

        {event.registrationState === "open" && (
          <>
            {error && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
            <DynamicForm fields={event.formFields} onSubmit={handleRegister} loading={loading}>
              {/* Ticket category choice appears above the Register button */}
              <div>
                <p className="mb-1 text-sm font-medium">Ticket category *</p>
                {event.ticketCategories.map((t) => (
                  <label key={t.name} className="block text-sm">
                    <input type="radio" name="ticket" disabled={t.seatsLeft <= 0} checked={ticket === t.name} onChange={() => setTicket(t.name)} />{" "}
                    {t.name} ({t.seatsLeft <= 0 ? "sold out" : t.seatsLeft + " left"})
                  </label>
                ))}
              </div>
            </DynamicForm>
          </>
        )}
      </div>
    </EventLandingPage>
  );
}