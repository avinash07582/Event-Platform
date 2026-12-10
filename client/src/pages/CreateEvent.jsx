import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEvent, uploadEventImages } from "../api/events";
import EventFields from "../components/EventFields";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 3 * 1024 * 1024;

const STEPS = [
  "Basic Info",
  "Date & Venue",
  "Organizer & Contact",
  "Images",
];

export default function CreateEvent() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [values, setValues] = useState({
    title: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    mode: "offline",
    venue: "",
    organizerName: "",
    contactEmail: "",
    contactPhone: "",
  });

  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [bannerPreview, logoPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleImagePick = (file, currentPreview, setFile, setPreview) => {
    setError("");
    if (currentPreview) URL.revokeObjectURL(currentPreview);

    if (!file) {
      setFile(null);
      setPreview("");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFile(null);
      setPreview("");
      setError("Only JPEG, PNG, and WebP images are allowed");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setFile(null);
      setPreview("");
      setError("Image must be 3 MB or smaller");
      return;
    }

    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const validateStep = (currentStep) => {
    setError("");

    if (currentStep === 1) {
      if (values.title.trim().length < 3) {
        setError("Event name must be at least 3 characters");
        return false;
      }
    }

    if (currentStep === 2) {
      if (!values.date) {
        setError("Event date is required");
        return false;
      }
      if (!values.startTime) {
        setError("Start time is required");
        return false;
      }
      if (!values.endTime) {
        setError("End time is required");
        return false;
      }
      if (values.endTime <= values.startTime) {
        setError("End time must be later than start time");
        return false;
      }
      if (!values.venue.trim()) {
        setError(
          values.mode === "online"
            ? "Meeting link is required"
            : "Venue is required"
        );
        return false;
      }
    }

    if (currentStep === 3) {
      const email = values.contactEmail.trim();
      const phone = values.contactPhone.trim();

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Please enter a valid contact email");
        return false;
      }
      if (phone && !/^\d{10,15}$/.test(phone)) {
        setError("Contact phone must be 10 to 15 digits");
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  const handleFinish = async (e) => {
    e.preventDefault();
     if (step < 4) {
    handleNext();
    return;
  }
    
    setError("");

    setIsSubmitting(true);
    try {
      const event = await createEvent({
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
        mode: values.mode,
        venue: values.venue.trim(),
        organizerName: values.organizerName.trim(),
        contactEmail: values.contactEmail.trim(),
        contactPhone: values.contactPhone.trim(),
      });

      if (bannerFile || logoFile) {
        const formData = new FormData();
        if (bannerFile) formData.append("banner", bannerFile);
        if (logoFile) formData.append("logo", logoFile);
        await uploadEventImages(event._id, formData);
      }

      navigate(`/events/${event._id}/manage`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPercent = (step / STEPS.length) * 100;

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Create Event</h1>
        <p className="mt-1 text-sm text-slate-600">
          Step {step} of {STEPS.length}: {STEPS[step - 1]}
        </p>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="mt-2 grid grid-cols-4 text-xs text-slate-500">
            {STEPS.map((label, idx) => (
              <span
                key={label}
                className={
                  idx + 1 <= step ? "font-semibold text-indigo-600" : ""
                }
              >
                {idx + 1}. {label}
              </span>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleFinish} className="mt-6 space-y-6" noValidate>
          <EventFields
            values={values}
            onChange={handleChange}
            step={step}
            bannerPreview={bannerPreview}
            logoPreview={logoPreview}
            onBannerChange={(e) =>
              handleImagePick(
                e.target.files?.[0],
                bannerPreview,
                setBannerFile,
                setBannerPreview
              )
            }
            onLogoChange={(e) =>
              handleImagePick(
                e.target.files?.[0],
                logoPreview,
                setLogoFile,
                setLogoPreview
              )
            }
          />

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button
                type="button"
                 key="next-button"
                onClick={handleNext}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                key="create-button"
                disabled={isSubmitting}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
              >
                {isSubmitting ? "Creating event..." : "Create Event"}
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
