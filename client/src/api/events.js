import api from "./axios";

// Load organization dashboard stats, upcoming/past events, and recent registrations
export const getDashboard = async () => {
  const res = await api.get("/dashboard");
  return res.data;
};

// Load all events for the logged-in organization (optional status filter)
export const getEvents = async (status = "") => {
  const params = status ? { status } : {};
  const res = await api.get("/events", { params });
  return res.data.events;
};

// Load a single event owned by the logged-in organization
export const getEvent = async (id) => {
  const res = await api.get(`/events/${id}`);
  return res.data.event;
};

// Create a new event with basic details
export const createEvent = async (data) => {
  const res = await api.post("/events", data);
  return res.data.event;
};

// Update basic details of an existing event
export const updateEvent = async (id, data) => {
  const res = await api.put(`/events/${id}`, data);
  return res.data.event;
};

// Upload event banner and/or logo files
export const uploadEventImages = async (id, formData) => {
  const res = await api.post(`/events/${id}/images`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.event;
};

export const saveLandingPage = (id, data) => api.put("/events/" + id + "/landing-page", data);
export const saveFormFields = (id, formFields) => api.put("/events/" + id + "/form-fields", { formFields });
export const saveTickets = (id, data) => api.put("/events/" + id + "/tickets", data);
export const changeStatus = (id, action) => api.put("/events/" + id + "/status", { action });
export const deleteEvent = (id) => api.delete("/events/" + id);
