import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getRegistration } from "../api/public";

export default function Confirmation() {
  const { slug, registrationId } = useParams();
  const [reg, setReg] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getRegistration(registrationId)
      .then((res) => setReg(res.data.registration))
      .catch((err) => setError(err.response?.data?.message || "Failed to load"));
  }, [registrationId]);

  const copyId = async () => {
    await navigator.clipboard.writeText(registrationId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (error) return <p className="p-10 text-center text-red-600">{error}</p>;
  if (!reg) return <p className="p-10 text-center">Loading...</p>;

  return (
    <main className="mx-auto max-w-md p-6">
      <div className="space-y-3 rounded border bg-white p-6 text-center shadow-sm">
        <p className="text-4xl">✅</p>
        <h1 className="text-2xl font-bold">You are registered!</h1>
        <p>Thank you, {reg.name}. A confirmation email is on its way.</p>

        <div className="rounded bg-slate-100 p-3">
          <p className="text-xs text-slate-500">Registration ID</p>
          <p className="text-xl font-bold">{reg.registrationId}</p>
          <button onClick={copyId} className="mt-1 text-sm text-indigo-600">{copied ? "Copied!" : "Copy"}</button>
        </div>

        <div className="text-left text-sm">
          <p><b>Event:</b> {reg.event.title}</p>
          <p><b>Date:</b> {new Date(reg.event.date).toLocaleDateString()}</p>
          <p><b>Time:</b> {reg.event.startTime}</p>
          <p><b>Venue:</b> {reg.event.venue}</p>
          <p><b>Ticket:</b> {reg.ticketCategoryName}</p>
        </div>

        <div className="flex justify-center gap-3">
          <button onClick={() => window.print()} className="rounded border px-3 py-1 text-sm">Print</button>
          <Link to={"/event/" + slug} className="rounded border px-3 py-1 text-sm">Back to event</Link>
        </div>
      </div>
    </main>
  );
}