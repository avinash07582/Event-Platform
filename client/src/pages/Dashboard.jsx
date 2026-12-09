import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { getDashboard } from "../api/events";

const STATUS_BADGE = {
  draft: "bg-slate-100 text-slate-700",
  published: "bg-emerald-100 text-emerald-700",
  closed: "bg-amber-100 text-amber-800",
  cancelled: "bg-red-100 text-red-700",
};

const formatDate = (dateValue) => {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function Dashboard() {
  const { user } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const result = await getDashboard();
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Failed to load dashboard");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-600">
          Loading dashboard...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-xl bg-red-50 border border-red-200 p-6 text-sm text-red-700">
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Welcome back, <span className="font-medium">{user?.name}</span>.
          </p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          + Create Event
        </Link>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Events</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data.totalEvents}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Active Events</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {data.activeEvents}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Registrations
          </p>
          <p className="mt-2 text-3xl font-bold text-indigo-600">
            {data.totalRegistrations}
          </p>
        </div>
      </div>

      {data.totalEvents === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-base font-medium text-slate-800">
            No events yet. Create your first event.
          </p>
          <Link
            to="/events/new"
            className="mt-4 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            Create Event
          </Link>
        </div>
      ) : (
        <>
          {/* Upcoming & Past Events */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Events
              </h2>
              {data.upcomingEvents.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No upcoming events scheduled.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {data.upcomingEvents.map((event) => (
                    <li
                      key={event._id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/events/${event._id}/manage`}
                          className="text-sm font-medium text-slate-900 hover:text-indigo-600 truncate block"
                        >
                          {event.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {formatDate(event.date)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          STATUS_BADGE[event.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {event.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-base font-semibold text-slate-900">
                Past Events
              </h2>
              {data.pastEvents.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No past events yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {data.pastEvents.map((event) => (
                    <li
                      key={event._id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/events/${event._id}/manage`}
                          className="text-sm font-medium text-slate-900 hover:text-indigo-600 truncate block"
                        >
                          {event.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {formatDate(event.date)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          STATUS_BADGE[event.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {event.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Recent Registrations */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Registrations
            </h2>
            {data.recentRegistrations.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No participant registrations yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Reg ID</th>
                      <th className="py-2 pr-4">Participant</th>
                      <th className="py-2 pr-4">Event</th>
                      <th className="py-2 pr-4">Ticket</th>
                      <th className="py-2">Registered On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentRegistrations.map((reg) => (
                      <tr key={reg._id}>
                        <td className="py-2.5 pr-4 font-mono text-xs text-slate-700">
                          {reg.registrationId}
                        </td>
                        <td className="py-2.5 pr-4">
                          <div className="font-medium text-slate-900">
                            {reg.name || "—"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {reg.email || ""}
                          </div>
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {reg.event?.title || "—"}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {reg.ticketCategoryName || "—"}
                        </td>
                        <td className="py-2.5 text-slate-500">
                          {formatDate(reg.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
