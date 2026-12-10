import { useEffect, useState } from "react";
import { exportCsv, getRegistrationDetails, getRegistrations } from "../api/registration";

const inputClass = "rounded border px-3 py-2 text-sm";
const emptyFilters = { search: "", ticketCategory: "", from: "", to: "" };

export default function Participants({ event }) {
  const eventId = event._id;
  const [filters, setFilters] = useState(emptyFilters);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null); // the participant whose details are open

  // Load the list with the given filters
  const load = async (currentFilters) => {
    setLoading(true);
    setError("");
    try {
      const res = await getRegistrations(eventId, currentFilters);
      setItems(res.data.items);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load participants");
    }
    setLoading(false);
  };

  useEffect(() => {
    load(emptyFilters);
  }, [eventId]);

  const handleSearch = (e) => {
    e.preventDefault();
    load(filters);
  };

  const handleClear = () => {
    setFilters(emptyFilters);
    load(emptyFilters);
  };

  const handleView = async (regId) => {
    try {
      const res = await getRegistrationDetails(eventId, regId);
      setSelected(res.data.registration);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load details");
    }
  };

  // Download the CSV with the current filters
  const handleExport = async () => {
    try {
      const res = await exportCsv(eventId, filters);
      const url = URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = event.slug + "-participants.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Export failed");
    }
  };

  return (
    <div className="space-y-3 rounded border bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Participants</h2>
        <button onClick={handleExport} className="rounded bg-green-600 px-3 py-1 text-sm text-white">Export CSV</button>
      </div>

      {/* Search and filters */}
      <form onSubmit={handleSearch} className="flex flex-wrap gap-2">
        <input placeholder="Search name, email or phone" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className={inputClass + " flex-1"} />
        <select value={filters.ticketCategory} onChange={(e) => setFilters({ ...filters, ticketCategory: e.target.value })} className={inputClass}>
          <option value="">All tickets</option>
          {event.ticketCategories.map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}
        </select>
        <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={inputClass} />
        <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={inputClass} />
        <button className="rounded bg-indigo-600 px-3 py-2 text-sm text-white">Search</button>
        <button type="button" onClick={handleClear} className="rounded border px-3 py-2 text-sm">Clear</button>
      </form>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && items.length === 0 && <p className="text-sm text-slate-500">No participants found.</p>}

      {!loading && items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-1">ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Ticket</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r._id} className="border-b">
                  <td className="py-1">{r.registrationId}</td>
                  <td>{r.name}</td>
                  <td>{r.email}</td>
                  <td>{r.phone}</td>
                  <td>{r.ticketCategoryName}</td>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td><button onClick={() => handleView(r._id)} className="text-indigo-600">View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Full details of one participant */}
      {selected && (
        <div className="space-y-1 rounded border bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <h3 className="font-semibold">{selected.name} ({selected.registrationId})</h3>
            <button onClick={() => setSelected(null)} className="text-slate-500">Close</button>
          </div>
          <p><b>Ticket:</b> {selected.ticketCategoryName}</p>
          <p><b>Registered:</b> {new Date(selected.createdAt).toLocaleString()}</p>
          {event.formFields.map((f) => {
            const answer = selected.answers ? selected.answers[f.key] : "";
            return (
              <p key={f.key}>
                <b>{f.label}:</b> {Array.isArray(answer) ? answer.join(", ") : answer || "-"}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}