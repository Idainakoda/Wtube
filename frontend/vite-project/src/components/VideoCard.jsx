import { Link } from "react-router-dom";
import { Clock } from "lucide-react";

function VideoCard({ video }) {
  return (
    <Link
      to={`/watch/${video.id}`}
      className="group min-w-0"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden rounded-xl bg-[#252536]">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        {/* Duration */}
        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs text-white">
          {video.duration}
        </span>
      </div>

      {/* Video Details */}
      <div className="mt-3 flex gap-3">
        <div className="h-9 w-9 shrink-0 rounded-full bg-teal-500/20 flex items-center justify-center text-sm font-semibold text-teal-400">
          {video.channel.charAt(0)}
        </div>

        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-teal-400 transition">
            {video.title}
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            {video.channel}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {video.views} views · {video.timeAgo}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default VideoCard;
