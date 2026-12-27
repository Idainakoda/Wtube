import { apiFetch, handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;
if (!API_URL) throw new Error("API base URL is not configured");

export const toggleVideoLike = async (videoId) => {
  const response = await apiFetch(`/likes/toggle/v/${encodeURIComponent(videoId)}`, { method: "POST" });
  return handleResponse(response, "Unable to update video like");
};

export const getLikedVideos = async ({ signal } = {}) => {
  const response = await apiFetch("/likes/videos", { signal });
  return handleResponse(response, "Unable to fetch liked videos");
};
