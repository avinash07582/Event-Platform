import api from "./axios";



export const getDashboard = () => api.get("/dashboard").then((res) => res.data);

export const getEvents = (status = "") =>
  api.get("/events", { params: status ? { status } : {} }).then((res) => res.data.events);

export const getEvent = (id) => api.get(`/events/${id}`).then((res) => res.data.event);

export const createEvent = (data) => api.post("/events", data).then((res) => res.data.event);

export const updateEvent = (id, data) =>
  api.put(`/events/${id}`, data).then((res) => res.data.event);

// FormData bhejne par axios khud sahi multipart header laga deta hai
export const uploadEventImages = (id, formData) =>
  api.post(`/events/${id}/images`, formData).then((res) => res.data.event);

export const saveLandingPage = (id, data) =>
  api.put(`/events/${id}/landing-page`, data).then((res) => res.data.event);

export const saveFormFields = (id, formFields) =>
  api.put(`/events/${id}/form-fields`, { formFields }).then((res) => res.data.event);

export const saveTickets = (id, data) =>
  api.put(`/events/${id}/tickets`, data).then((res) => res.data.event);

export const changeStatus = (id, action) =>
  api.put(`/events/${id}/status`, { action }).then((res) => res.data.event);

export const deleteEvent = (id) => api.delete(`/events/${id}`).then((res) => res.data);