import { apiFetch, handleResponse } from "./apiUtils";

const API_URL = import.meta.env.VITE_API_BASE_URL;
if (!API_URL) throw new Error("API base URL is not configured");

export const getVideoComments = async (videoId, page = 1, limit = 10, { signal } = {}) => {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  const response = await apiFetch(`/comments/${encodeURIComponent(videoId)}?${query}`, { signal });
  return handleResponse(response, "Failed to fetch comments");
};

export const addComment = async (videoId, content, parentCommentId = null) => {
  const response = await apiFetch(`/comments/${encodeURIComponent(videoId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, ...(parentCommentId ? { parentCommentId } : {}) }),
  });
  return handleResponse(response, "Failed to add comment");
};

export const updateComment = async (commentId, content) => {
  const response = await apiFetch(`/comments/c/${encodeURIComponent(commentId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  return handleResponse(response, "Failed to update comment");
};

export const deleteComment = async (commentId) => {
  const response = await apiFetch(`/comments/c/${encodeURIComponent(commentId)}`, { method: "DELETE" });
  return handleResponse(response, "Failed to delete comment");
};

export const toggleCommentLike = async (commentId) => {
  const response = await apiFetch(`/likes/toggle/c/${encodeURIComponent(commentId)}`, { method: "POST" });
  return handleResponse(response, "Failed to update comment like");
};
