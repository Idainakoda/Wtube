import { apiFetch, handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;
if (!API_URL) throw new Error("API base URL is not configured");

export const getUserPlaylists = async (userId, { signal } = {}) => {
  const response = await apiFetch(`/playlists/user/${encodeURIComponent(userId)}`, { signal });
  return handleResponse(response, "Unable to fetch playlists");
};

export const getPlaylistById = async (playlistId, { signal } = {}) => {
  const response = await apiFetch(`/playlists/${encodeURIComponent(playlistId)}`, { signal });
  return handleResponse(response, "Unable to fetch playlist");
};

export const createPlaylist = async (name, description = "") => {
  const response = await apiFetch("/playlists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description }),
  });
  return handleResponse(response, "Unable to create playlist");
};

export const updatePlaylist = async (playlistId, fields) => {
  const response = await apiFetch(`/playlists/${encodeURIComponent(playlistId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  });
  return handleResponse(response, "Unable to update playlist");
};

export const deletePlaylist = async (playlistId) => {
  const response = await apiFetch(`/playlists/${encodeURIComponent(playlistId)}`, { method: "DELETE" });
  return handleResponse(response, "Unable to delete playlist");
};

export const addVideoToPlaylist = async (videoId, playlistId) => {
  const response = await apiFetch(`/playlists/add/${encodeURIComponent(videoId)}/${encodeURIComponent(playlistId)}`, { method: "PATCH" });
  return handleResponse(response, "Unable to save video");
};

export const removeVideoFromPlaylist = async (videoId, playlistId) => {
  const response = await apiFetch(`/playlists/remove/${encodeURIComponent(videoId)}/${encodeURIComponent(playlistId)}`, { method: "PATCH" });
  return handleResponse(response, "Unable to remove video");
};
