import api from "./axios";

// Fetch the currently logged-in organization from the httpOnly cookie session
export const getMe = async () => {
  const res = await api.get("/auth/me");
  return res.data.user;
};

// Log in with email and password
export const login = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data.user;
};

// Register a new organization using multipart/form-data
export const signup = async (formData) => {
  const res = await api.post("/auth/signup", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.user;
};

// Clear the httpOnly auth cookie on the server
export const logout = async () => {
  const res = await api.post("/auth/logout");
  return res.data;
};
