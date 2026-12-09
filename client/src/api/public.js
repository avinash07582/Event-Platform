import api from "./axios";

export const getPublicEvent = (slug) => api.get("/public/events/" + slug);
export const registerForEvent = (slug, data) => api.post("/public/events/" + slug + "/register", data);
export const getRegistration = (registrationId) => api.get("/public/registrations/" + registrationId);