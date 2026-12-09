import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEvent, saveFormFields } from "../api/events";
import DynamicForm from "../components/DynamicForm";

const types = ["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date"];

// One-click fields for the most common questions
const quickFields = [
  { label: "College / University", fieldType: "text" },
  { label: "Course / Branch", fieldType: "text" },
  { label: "Year of Study", fieldType: "dropdown", options: ["1st Year", "2nd Year", "3rd Year", "4th Year"] },
  { label: "Company", fieldType: "text" },
  { label: "Designation", fieldType: "text" },
  { label: "Age", fieldType: "number" },
  { label: "Gender", fieldType: "radio", options: ["Male", "Female", "Other"] },
  { label: "Address", fieldType: "textarea" },
];

// "College Name" -> "college_name" (and add _2 if already used)
const makeKey = (label, usedKeys) => {
  const base = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "field";
  let key = base;
  let n = 2;
  while (usedKeys.includes(key)) {
    key = base + "_" + n;
    n++;
  }
  return key;
};

const inputClass = "rounded border px-3 py-2 text-sm";

export default function FormBuilder() {
  const { id } = useParams();
  const [fields, setFields] = useState(null);
  const [custom, setCustom] = useState({ label: "", fieldType: "text", required: false, optionsText: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

 
useEffect(() => {
  getEvent(id)
    .then((e) => {
      setFields(
        (e.formFields || []).map((f) => ({
          label: f.label,
          key: f.key,
          fieldType: f.fieldType,
          required: f.required,
          options: f.options || [],
        }))
      );
    })
    .catch((err) => {
      setError(err.response?.data?.message || "Failed to load form");
    });
}, [id]);


  if (!fields && error) return <p className="p-6 text-red-600">{error}</p>;
  if (!fields) return <p className="p-6">Loading...</p>;

  // Add one field to the list
  const addField = (field) => {
    setError("");
    if (fields.some((f) => f.label.toLowerCase() === field.label.toLowerCase())) {
      return setError("A field with this label already exists");
    }
    const key = makeKey(field.label, fields.map((f) => f.key));
    setFields([...fields, { ...field, key }]);
  };

  const addCustom = () => {
    const label = custom.label.trim();
    if (!label) return setError("Enter a label for the field");

    let options = [];
    if (["dropdown", "radio", "checkbox"].includes(custom.fieldType)) {
      options = custom.optionsText.split(",").map((o) => o.trim()).filter((o) => o);
      if (options.length < 2) return setError("Type at least 2 options separated by commas");
    }
    addField({ label, fieldType: custom.fieldType, required: custom.required, options });
    setCustom({ label: "", fieldType: "text", required: false, optionsText: "" });
  };

  const toggleRequired = (index) => {
    setFields(fields.map((f, i) => (i === index ? { ...f, required: !f.required } : f)));
  };

  const removeField = (index) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await saveFormFields(id, fields);
      setMessage("Saved!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    }
    setSaving(false);
  };

  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-4 md:grid-cols-2">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Registration Form</h1>
          <Link to={"/events/" + id + "/manage"} className="text-sm text-indigo-600">Back to event</Link>
        </div>

        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded bg-green-50 p-2 text-sm text-green-700">{message}</p>}

        {/* Current fields */}
        <div className="space-y-2">
          {fields.map((f, index) => {
            const locked = f.key === "name" || f.key === "email";
            return (
              <div key={f.key} className="flex items-center justify-between rounded border bg-white p-2 text-sm">
                <div>
                  <p className="font-medium">{f.label}</p>
                  <p className="text-xs text-slate-500">{f.fieldType}{f.options.length > 0 && ": " + f.options.join(", ")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <label><input type="checkbox" checked={f.required} onChange={() => toggleRequired(index)} /> Required</label>
                  <button onClick={() => removeField(index)} disabled={locked} className="rounded bg-red-500 px-2 py-1 text-white disabled:opacity-30">Remove</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick add */}
        <div>
          <p className="mb-1 text-sm font-semibold">Quick add</p>
          <div className="flex flex-wrap gap-2">
            {quickFields.map((q) => (
              <button key={q.label} onClick={() => addField({ label: q.label, fieldType: q.fieldType, required: false, options: q.options || [] })} className="rounded border px-2 py-1 text-xs">
                + {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom field */}
        <div className="space-y-2 rounded border bg-white p-3">
          <p className="text-sm font-semibold">Add your own field</p>
          <input placeholder="Label (e.g. T-shirt size)" value={custom.label} onChange={(e) => setCustom({ ...custom, label: e.target.value })} className={inputClass + " w-full"} />
          <select value={custom.fieldType} onChange={(e) => setCustom({ ...custom, fieldType: e.target.value })} className={inputClass + " w-full"}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
          {["dropdown", "radio", "checkbox"].includes(custom.fieldType) && (
            <input placeholder="Options separated by commas: S, M, L" value={custom.optionsText} onChange={(e) => setCustom({ ...custom, optionsText: e.target.value })} className={inputClass + " w-full"} />
          )}
          <label className="block text-sm">
            <input type="checkbox" checked={custom.required} onChange={(e) => setCustom({ ...custom, required: e.target.checked })} /> Required
          </label>
          <button onClick={addCustom} className="rounded bg-slate-800 px-3 py-1 text-sm text-white">Add field</button>
        </div>

        <button onClick={handleSave} disabled={saving} className="w-full rounded bg-indigo-600 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? "Saving..." : "Save form"}
        </button>
      </div>

      {/* Live preview */}
      <div>
        <h2 className="mb-2 font-semibold">Preview</h2>
        <div className="rounded border bg-white p-4">
          <DynamicForm fields={fields} disabled onSubmit={() => {}} />
        </div>
      </div>
    </main>
  );
}