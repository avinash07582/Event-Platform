import { useEffect, useState } from "react";
import { getStats } from "../api/registration";

export default function EventStats({ eventId }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getStats(eventId)
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load stats"));
  }, [eventId]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <p>Loading stats...</p>;

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded border bg-white p-4">
          <p className="text-sm text-slate-500">Total registrations</p>
          <p className="text-3xl font-bold">{stats.totalRegistrations}</p>
        </div>
        <div className="rounded border bg-white p-4">
          <p className="text-sm text-slate-500">Seats remaining</p>
          <p className="text-3xl font-bold">{stats.seatsRemaining}</p>
        </div>
      </div>

      <div className="rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">By ticket category</h2>
        {stats.perCategory.map((c) => {
          const percent = c.quantity === 0 ? 0 : Math.round((c.registered / c.quantity) * 100);
          return (
            <div key={c.name} className="mb-3">
              <div className="flex justify-between text-sm">
                <span>{c.name}</span>
                <span>{c.registered} of {c.quantity} ({c.seatsLeft} left)</span>
              </div>
              <div className="h-2 rounded bg-slate-200">
                <div className="h-2 rounded bg-indigo-600" style={{ width: percent + "%" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}