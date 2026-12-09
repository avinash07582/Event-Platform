
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEvent } from "../api/events";

export default function ManageEvent() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadEvent = async () => {
      try {
        const result = await getEvent(id);
        if (isMounted) {
          setEvent(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Failed to load event");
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
    return (
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-600">
          Loading event...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="rounded-xl bg-red-50 border border-red-200 p-6 text-sm text-red-700">
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{event.title}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Status:{" "}
              <span className="font-semibold capitalize text-slate-800">
                {event.status}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/events/${event._id}/edit`}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              Edit Details
            </Link>

            <Link
              to={`/events/${event._id}/landing-page`}
              className="rounded-lg border border-indigo-300 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 transition"
            >
              Edit Landing Page
            </Link>

<Link
  to={`/events/${event._id}/form`}
  className="rounded-lg border border-green-300 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50 transition"
>
  Manage Registration Form
</Link>

<Link
  to={`/events/${event._id}/tickets`}
  className="rounded-lg border border-purple-300 px-4 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50 transition"
>
  Manage Tickets
</Link>


            <Link
              to="/events"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              Back to My Events
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
