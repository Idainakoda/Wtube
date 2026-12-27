
import { handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_URL) {
  throw new Error("API base URL is not configured");
}

export const getUserPlaylists = async (userId, { signal } = {}) => {
  const response = await fetch(
    `${API_URL}/playlists/user/${userId}`,
    {
      method: "GET",
      credentials: "include",
      signal,
    }
  );

  return handleResponse(response, "Unable to fetch playlists");
};

export const createPlaylist = async (name, description = "") => {
  const response = await fetch(`${API_URL}/playlists`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, description }),
  });

  return handleResponse(response, "Unable to create playlist");
};

export const addVideoToPlaylist = async (videoId, playlistId) => {
  const response = await fetch(
    `${API_URL}/playlists/add/${videoId}/${playlistId}`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  return handleResponse(response, "Unable to save video");
};
