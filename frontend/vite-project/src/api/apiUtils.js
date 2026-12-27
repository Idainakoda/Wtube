const API_URL = import.meta.env.VITE_API_BASE_URL;
let refreshInFlight;

async function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_URL}/users/refresh-token`, {
      method: "POST",
      credentials: "include",
    }).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export async function apiFetch(path, options = {}) {
  const request = () => fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
  });

  let response = await request();
  const isAuthRequest = ["/users/login", "/users/register", "/users/refresh-token"].some(
    (suffix) => path.startsWith(suffix)
  );

  if (response.status === 401 && !isAuthRequest) {
    const refreshed = await refreshSession();
    if (refreshed.ok) response = await request();
  }
  return response;
}

export const handleResponse = async (response, fallbackMessage) => {
  let result;
  try {
    result = await response.json();
  } catch {
    const error = new Error(fallbackMessage);
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(result.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }
  return result.data;
};
