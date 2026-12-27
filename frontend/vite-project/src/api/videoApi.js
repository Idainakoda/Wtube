import { apiFetch, handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;
if (!API_URL) throw new Error("API base URL is not configured");

export const getAllVideos = async (options = {}) => {
  const { signal, ...params } = options;
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 12),
    sortBy: params.sortBy ?? "createdAt",
    sortType: params.sortType ?? "desc",
  });
  if (params.query?.trim()) query.set("query", params.query.trim());
  if (params.userId) query.set("userId", params.userId);
  if (params.includeUnpublished) query.set("includeUnpublished", "true");

  const response = await apiFetch(`/videos?${query}`, { signal });
  return handleResponse(response, "Failed to fetch videos");
};

export const getVideoById = async (videoId, { signal } = {}) => {
  const response = await apiFetch(`/videos/${encodeURIComponent(videoId)}`, { signal });
  return handleResponse(response, "Failed to fetch video");
};

export const publishVideo = async (formData) => {
  const response = await apiFetch("/videos", { method: "POST", body: formData });
  return handleResponse(response, "Failed to publish video");
};

export const updateVideo = async (videoId, { title, description, thumbnail }) => {
  const body = new FormData();
  if (title !== undefined) body.append("title", title);
  if (description !== undefined) body.append("description", description);
  if (thumbnail) body.append("thumbnail", thumbnail);
  const response = await apiFetch(`/videos/${encodeURIComponent(videoId)}`, { method: "PATCH", body });
  return handleResponse(response, "Failed to update video");
};

export const deleteVideo = async (videoId) => {
  const response = await apiFetch(`/videos/${encodeURIComponent(videoId)}`, { method: "DELETE" });
  return handleResponse(response, "Failed to delete video");
};

export const toggleVideoPublish = async (videoId) => {
  const response = await apiFetch(`/videos/toggle/publish/${encodeURIComponent(videoId)}`, { method: "PATCH" });
  return handleResponse(response, "Failed to change publish status");
};

export const getUserChannelSubscribers = async (channelId, { signal } = {}) => {
  const response = await apiFetch(`/subscriptions/c/${encodeURIComponent(channelId)}`, { signal });
  return handleResponse(response, "Failed to fetch subscriber count");
};

export const toggleSubscription = async (channelId) => {
  const response = await apiFetch(`/subscriptions/c/${encodeURIComponent(channelId)}`, { method: "POST" });
  return handleResponse(response, "Failed to update subscription");
};

export const getChannelProfile = async (username, { signal } = {}) => {
  const response = await apiFetch(`/users/channelProfile/${encodeURIComponent(username)}`, { signal });
  return handleResponse(response, "Failed to fetch channel");
};

export const getSubscribedChannels = async (userId, { signal } = {}) => {
  const response = await apiFetch(`/subscriptions/u/${encodeURIComponent(userId)}`, { signal });
  return handleResponse(response, "Failed to fetch subscriptions");
};

export const getWatchHistory = async ({ signal } = {}) => {
  const response = await apiFetch("/users/history", { signal });
  return handleResponse(response, "Failed to fetch watch history");
};
