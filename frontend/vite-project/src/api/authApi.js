
const API_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_URL) {
  throw new Error("VITE_API_BASE_URL is not configured");
}

const handleResponse = async (response, fallbackMessage) => {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(fallbackMessage);
  }

  if (!response.ok) {
    const error = new Error(result.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }

  return result.data;
};

export const registerUser = async (formData) => {
  const response = await fetch(`${API_URL}/users/register`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  return handleResponse(response, "Registration failed");
};

export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/users/login`, {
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
  const response = await fetch(`${API_URL}/users/logout`, {
    method: "POST",
    credentials: "include",
  });

  return handleResponse(response, "Logout failed");
};

export const getCurrentUser = async () => {
  const response = await fetch(`${API_URL}/users/current-user`, {
    method: "GET",
    credentials: "include",
  });

  return handleResponse(response, "Unable to fetch current user");
};

export const refreshAccessToken = async () => {
  const response = await fetch(`${API_URL}/users/refresh-token`, {
    method: "POST",
    credentials: "include",
  });

  return handleResponse(response, "Unable to refresh session");
};
