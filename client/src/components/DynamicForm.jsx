import { useState } from "react";

const inputClass = "w-full rounded border px-3 py-2 text-sm";

// fields: the form fields. onSubmit(answers) is called only when everything is valid.
// disabled: preview mode, nothing can be submitted. children: extra content above the button.
export default function DynamicForm({ fields, onSubmit, disabled, loading, buttonText = "Register", children }) {
  const [answers, setAnswers] = useState({}); // example: { name: "Ravi", email: "r@x.com" }
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => setAnswers({ ...answers, [key]: value });

  // For checkboxes the answer is a list. Add or remove one option.
  const toggleOption = (key, option) => {
    const current = answers[key] || [];
    const next = current.includes(option) ? current.filter((o) => o !== option) : [...current, option];
    setValue(key, next);
  };

  // Check every field. Returns true if all fine.
  const validate = () => {
    const found = {};
    for (const f of fields) {
      const value = answers[f.key];
      const empty = f.fieldType === "checkbox" ? !value || value.length === 0 : !value || String(value).trim() === "";

      if (empty) {
        if (f.required) found[f.key] = f.label + " is required";
        continue;
      }
      if (f.fieldType === "email" && !/^\S+@\S+\.\S+$/.test(value)) found[f.key] = "Enter a valid email";
      if (f.fieldType === "phone" && !/^\d{10,15}$/.test(value)) found[f.key] = "Phone must be 10 to 15 digits";
      if (f.fieldType === "number" && isNaN(Number(value))) found[f.key] = "Enter a number";
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled) return;
    if (validate()) onSubmit(answers);
  };

  // Draw the right input for each field type
  const renderInput = (f) => {
    const value = answers[f.key] || "";

    if (f.fieldType === "textarea") {
      return <textarea disabled={disabled} value={value} onChange={(e) => setValue(f.key, e.target.value)} className={inputClass} />;
    }
    if (f.fieldType === "dropdown") {
      return (
        <select disabled={disabled} value={value} onChange={(e) => setValue(f.key, e.target.value)} className={inputClass}>
          <option value="">Select...</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }
    if (f.fieldType === "radio") {
      return (
        <div className="space-y-1">
          {f.options.map((o) => (
            <label key={o} className="block text-sm">
              <input type="radio" name={f.key} disabled={disabled} checked={value === o} onChange={() => setValue(f.key, o)} /> {o}
            </label>
          ))}
        </div>
      );
    }
    if (f.fieldType === "checkbox") {
      const chosen = answers[f.key] || [];
      return (
        <div className="space-y-1">
          {f.options.map((o) => (
            <label key={o} className="block text-sm">
              <input type="checkbox" disabled={disabled} checked={chosen.includes(o)} onChange={() => toggleOption(f.key, o)} /> {o}
            </label>
          ))}
        </div>
      );
    }
    // text, email, phone, number, date all use a normal input
    const types = { text: "text", email: "email", phone: "tel", number: "number", date: "date" };
    return <input type={types[f.fieldType]} disabled={disabled} value={value} onChange={(e) => setValue(f.key, e.target.value)} className={inputClass} />;
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {fields.map((f) => (
        <div key={f.key}>
          <label className="block text-sm font-medium">
            {f.label} {f.required && <span className="text-red-600">*</span>}
          </label>
          {renderInput(f)}
          {errors[f.key] && <p className="text-xs text-red-600">{errors[f.key]}</p>}
        </div>
      ))}

      {children}

      <button disabled={disabled || loading} className="w-full rounded bg-indigo-600 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {loading ? "Please wait..." : buttonText}
      </button>
    </form>
  );
}