
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getEvent } from "../api/events";
import EventActions from "../components/EventActions";
import EventStats from "../components/EventStats";
import Participants from "../components/Participants";

export default function ManageEvent() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getEvent(id)
      .then((res) => setEvent(res))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load event")
      );
  }, [id]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!event) return <p className="p-6">Loading...</p>;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4">
      <EventActions event={event} setEvent={setEvent} />
      <EventStats eventId={id} />
      <Participants event={event} />
    </main>
  );
}
