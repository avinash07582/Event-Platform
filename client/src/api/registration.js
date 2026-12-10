import api from "./axios";

export const getStats = (id) => api.get("/events/" + id + "/stats");
export const getRegistrations = (id, params) => api.get("/events/" + id + "/registrations", { params });
export const getRegistrationDetails = (id, regId) => api.get("/events/" + id + "/registrations/" + regId);
export const exportCsv = (id, params) =>
  api.get("/events/" + id + "/registrations/export", { params, responseType: "blob" });