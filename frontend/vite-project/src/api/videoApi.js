const API_URL = "http://localhost:8000/api/v1";

export const getAllVideos = async ({ signal } = {}) => {
    const response = await fetch(
        `${API_URL}/videos?page=1&limit=12&sortBy=createdAt&sortType=desc`,
        { signal }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch videos");
    }

    return result.data;
};
