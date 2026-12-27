import { apiFetch, handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_URL) {
  throw new Error("VITE_API_BASE_URL is not configured");
}

export const registerUser = async (formData) => {
  const response = await apiFetch("/users/register", {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  return handleResponse(response, "Registration failed");
};

export const loginUser = async (credentials) => {
  const response = await apiFetch("/users/login", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  return handleResponse(response, "Login failed");
};

export const logoutUser = async () => {
  const response = await apiFetch("/users/logout", {
    method: "POST",
    credentials: "include",
  });

  return handleResponse(response, "Logout failed");
};

export const getCurrentUser = async () => {
  const response = await apiFetch("/users/current-user", {
    method: "GET",
    credentials: "include",
  });

  return handleResponse(response, "Unable to fetch current user");
};

export const refreshAccessToken = async () => {
  const response = await apiFetch("/users/refresh-token", { method: "POST" });

  return handleResponse(response, "Unable to refresh session");
};
