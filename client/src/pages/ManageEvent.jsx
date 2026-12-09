
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getEvent } from "../api/events";
import EventActions from "../components/EventActions";

export default function ManageEvent() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getEvent(id);

        if (isMounted) {
          setEvent(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Failed to load event"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return <p className="p-6">Loading event...</p>;
  }

  if (error) {
    return (
      <p className="p-6 text-red-600">
        {error}
      </p>
    );
  }

  if (!event) {
    return <p className="p-6">Event not found.</p>;
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4">
      <EventActions event={event} setEvent={setEvent} />
    </main>
  );
}
