import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEvent, saveTickets } from "../api/events";

// The datetime-local input needs "YYYY-MM-DDTHH:mm" in local time
const toInputValue = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const inputClass = "w-full rounded border px-3 py-2 text-sm";

export default function Tickets() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

 
useEffect(() => {
  getEvent(id)
    .then((e) => {
      setData({
        categories: (e.ticketCategories || []).map((t) => ({
          name: t.name,
          quantity: t.quantity,
        })),
        maxRegistrations: e.maxRegistrations,
        registrationStart: toInputValue(e.registrationStart),
        registrationEnd: toInputValue(e.registrationEnd),
      });
    })
    .catch((err) =>
      setError(err.response?.data?.message || "Failed to load tickets")
    );
}, [id]);


  if (!data && error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6">Loading...</p>;

  const changeCategory = (index, changes) => {
    setData({ ...data, categories: data.categories.map((c, i) => (i === index ? { ...c, ...changes } : c)) });
  };
  const addCategory = () => setData({ ...data, categories: [...data.categories, { name: "", quantity: 10 }] });
  const removeCategory = (index) => setData({ ...data, categories: data.categories.filter((_, i) => i !== index) });

  const totalSeats = data.categories.reduce((sum, c) => sum + Number(c.quantity || 0), 0);

  const handleSave = async () => {
    setError("");
    setMessage("");
    if (!data.registrationStart || !data.registrationEnd) return setError("Choose the registration start and end");

    setSaving(true);
    try {
      await saveTickets(id, {
        ticketCategories: data.categories,
        maxRegistrations: data.maxRegistrations,
        registrationStart: new Date(data.registrationStart).toISOString(),
        registrationEnd: new Date(data.registrationEnd).toISOString(),
      });
      setMessage("Saved!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    }
    setSaving(false);
  };

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tickets and Seats</h1>
        <Link to={"/events/" + id + "/manage"} className="text-sm text-indigo-600">Back to event</Link>
      </div>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      {message && <p className="rounded bg-green-50 p-2 text-sm text-green-700">{message}</p>}

      <div className="space-y-2 rounded border bg-white p-4">
        <h2 className="font-semibold">Ticket categories</h2>
        {data.categories.map((c, index) => (
          <div key={index} className="flex gap-2">
            <input placeholder="Name (General, VIP...)" value={c.name} onChange={(e) => changeCategory(index, { name: e.target.value })} className={inputClass} />
            <input type="number" min="0" value={c.quantity} onChange={(e) => changeCategory(index, { quantity: e.target.value })} className="w-28 rounded border px-3 py-2 text-sm" />
            <button onClick={() => removeCategory(index)} disabled={data.categories.length === 1} className="rounded bg-red-500 px-3 text-sm text-white disabled:opacity-30">X</button>
          </div>
        ))}
        <button onClick={addCategory} className="rounded border px-3 py-1 text-sm">+ Add category</button>
        <p className="text-sm text-slate-500">Total seats in categories: {totalSeats}</p>
      </div>

      <div className="space-y-2 rounded border bg-white p-4">
        <label className="text-sm">Maximum registrations for the whole event</label>
        <input type="number" min="1" value={data.maxRegistrations} onChange={(e) => setData({ ...data, maxRegistrations: e.target.value })} className={inputClass} />
        {totalSeats > Number(data.maxRegistrations) && (
          <p className="text-sm text-orange-600">Categories add up to more than the maximum. The smaller number wins.</p>
        )}

        <label className="text-sm">Registration starts</label>
        <input type="datetime-local" value={data.registrationStart} onChange={(e) => setData({ ...data, registrationStart: e.target.value })} className={inputClass} />
        <label className="text-sm">Registration ends</label>
        <input type="datetime-local" value={data.registrationEnd} onChange={(e) => setData({ ...data, registrationEnd: e.target.value })} className={inputClass} />
      </div>

      <button onClick={handleSave} disabled={saving} className="w-full rounded bg-indigo-600 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {saving ? "Saving..." : "Save"}
      </button>
    </main>
  );
}