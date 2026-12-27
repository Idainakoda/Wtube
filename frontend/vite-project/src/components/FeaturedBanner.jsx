
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import ImageWithFallback from "./common/ImageWithFallback";

function FeaturedBanner({ video }) {

  return (
    <section className="relative h-[280px] md:h-[340px] overflow-hidden rounded-2xl bg-[#20202D]">
      <ImageWithFallback
        src={video.thumbnail}
        fallbackSrc={import.meta.env.VITE_DEFAULT_AVATAR}
        alt={video.title}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#11111B] via-[#11111B]/80 to-transparent" />

      <div className="relative z-10 flex h-full max-w-xl flex-col justify-center p-6 md:p-10">
        <span className="mb-4 w-fit rounded-full bg-teal-400/15 px-3 py-1 text-xs font-semibold text-teal-400">
          FEATURED VIDEO
        </span>

        <h1 className="text-2xl font-bold text-white md:text-4xl">
          {video.title}
        </h1>

        <p className="mt-3 line-clamp-2 text-sm text-gray-300">
          {video.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/watch/${video._id}`}
            className="flex items-center gap-2 rounded-lg bg-teal-400 px-5 py-3 text-sm font-semibold text-[#11111B] hover:bg-teal-300 transition"
          >
            <Play size={18} fill="currentColor" />
            Watch Now
          </Link>

        </div>
      </div>
    </section>
  );
}

export default FeaturedBanner;
