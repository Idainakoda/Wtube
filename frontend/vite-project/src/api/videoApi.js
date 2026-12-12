const API_URL = import.meta.env.VITE_API_BASE_URL;

if(!API_URL){
    throw new Error("Api base URL is not configured");
    
}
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

export const getVideoById = async (videoId, { signal } = {}) => {
    const response = await fetch(
        `${API_URL}/videos/${videoId}`,
        { signal }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch video");
    }

    return result.data;
};

export const getUserChannelSubscribers = async(channelId, {signal}={})=> {
    const response = await fetch(
        `${API_URL}/subscriptions/c/${channelId}`,
        {signal,credentials: "include"}
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch subscriber count");
    }

    return result.data;
}

export const toggleSubscription = async (channelId, { signal } = {}) => {
    const response = await fetch(
        `${API_URL}/subscriptions/c/${channelId}`,
        {
            method: "POST",
            signal,
            credentials: "include",
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update subscription");
    }

    return result.data;
};