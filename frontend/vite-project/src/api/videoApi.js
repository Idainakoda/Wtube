import { handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_URL) {
  throw new Error("API base URL is not configured");
}

export const getAllVideos = async ({ signal } = {}) => {
  const response = await fetch(
    `${API_URL}/videos?page=1&limit=12&sortBy=createdAt&sortType=desc`,
    {
      signal,
      credentials: "include",
    }
  );

  return handleResponse(response, "Failed to fetch videos");
};

export const getVideoById = async (videoId, { signal } = {}) => {
  const response = await fetch(
    `${API_URL}/videos/${videoId}`,
    {
      signal,
      credentials: "include",
    }
  );

  return handleResponse(response, "Failed to fetch video");
};

export const getUserChannelSubscribers = async (
  channelId,
  { signal } = {}
) => {
  const response = await fetch(
    `${API_URL}/subscriptions/c/${channelId}`,
    {
      signal,
      credentials: "include",
    }
  );

  return handleResponse(response, "Failed to fetch subscriber count");
};

export const toggleSubscription = async (
  channelId,
  { signal } = {}
) => {
  const response = await fetch(
    `${API_URL}/subscriptions/c/${channelId}`,
    {
      method: "POST",
      signal,
      credentials: "include",
    }
  );

  return handleResponse(response, "Failed to update subscription");
};
