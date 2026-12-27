import { apiFetch, handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;
if (!API_URL) throw new Error("API base URL is not configured");

export const updateAccount = async ({ fullName, email }) => {
  const response = await apiFetch("/users/update-account", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName, email }),
  });
  return handleResponse(response, "Unable to update account");
};

export const changePassword = async (oldpassword, newpassword) => {
  const response = await apiFetch("/users/change-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ oldpassword, newpassword }),
  });
  return handleResponse(response, "Unable to change password");
};

export const changeAvatar = async (file) => {
  const body = new FormData();
  body.append("avatar", file);
  const response = await apiFetch("/users/change-avatar", { method: "PATCH", body });
  return handleResponse(response, "Unable to change avatar");
};

export const changeCoverImage = async (file) => {
  const body = new FormData();
  body.append("coverImage", file);
  const response = await apiFetch("/users/change-coverimage", { method: "PATCH", body });
  return handleResponse(response, "Unable to change cover image");
};
