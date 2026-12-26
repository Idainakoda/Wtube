const API_URL = import.meta.env.VITE_API_BASE_URL;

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

export const getVideoComments = async (videoId, page = 1, limit = 10, { signal } = {}) => {
  const response = await fetch(
    `${API_URL}/comments/${videoId}?page=${page}&limit=${limit}`,
    {
      method: "GET",
      credentials: "include",
      signal,
    }
  );

  return handleResponse(response, "Failed to fetch comments");
};

export const addComment = async (videoId, content) => {
  const response = await fetch(`${API_URL}/comments/${videoId}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  return handleResponse(response, "Failed to add comment");
};

export const updateComment = async (commentId, content) => {
  const response = await fetch(`${API_URL}/comments/c/${commentId}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  return handleResponse(response, "Failed to update comment");
};

export const deleteComment = async (commentId) => {
  const response = await fetch(`${API_URL}/comments/c/${commentId}`, {
    method: "DELETE",
    credentials: "include",
  });

  return handleResponse(response, "Failed to delete comment");
};

export const toggleCommentLike = async (commentId) => {
  const response = await fetch(
    `${API_URL}/likes/toggle/c/${commentId}`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  return handleResponse(response, "Failed to update comment like");
};
