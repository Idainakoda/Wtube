import { Link } from "react-router-dom";

function formatDuration(seconds = 0) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
    }

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function formatViews(views = 0) {
    return new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(views);
}

function formatTimeAgo(date) {
    if (!date) return "";

    const seconds = Math.floor(
        (Date.now() - new Date(date).getTime()) / 1000
    );

    if (!Number.isFinite(seconds) || seconds < 0) return "";
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

    return new Date(date).toLocaleDateString();
}

function VideoCard({ video }) {
    const channelName =
        video.owner?.fullName ||
        video.owner?.username ||
        "Unknown creator";

    const avatar = video.owner?.avatar;

    return (
        <Link to={`/watch/${video._id}`} className="group min-w-0">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-[#252536]">
                <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />

                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs text-white">
                    {formatDuration(video.duration)}
                </span>

                {Number.isFinite(video.progress) && (
                    <div className="absolute bottom-0 left-0 h-1 w-full bg-white/30">
                        <div
                            className="h-full bg-teal-400"
                            style={{
                                width: `${Math.min(100, Math.max(0, video.progress))}%`
                            }}
                        />
                    </div>
                )}
            </div>

            <div className="mt-3 flex gap-3">
                 
                    <img
                        src={avatar || import.meta.env.VITE_DEFAULT_AVATAR}
                        alt={channelName}
                        loading="lazy"
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                        onError={(event) => {
                            const fallback = import.meta.env.VITE_DEFAULT_AVATAR;

                            if (
                                event.currentTarget.dataset.fallbackApplied !== "true"
                            ) {
                                event.currentTarget.dataset.fallbackApplied = "true";
                                event.currentTarget.src = fallback;
                            }
                        }}
                    />

                <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-semibold text-white transition group-hover:text-teal-400">
                        {video.title}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                        {channelName}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        {formatViews(video.views)} views
                        {video.createdAt && ` · ${formatTimeAgo(video.createdAt)}`}
                    </p>
                </div>
            </div>
        </Link>
    );
}

export default VideoCard;
