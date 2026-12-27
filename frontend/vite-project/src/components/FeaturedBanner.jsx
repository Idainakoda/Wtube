
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import ImageWithFallback from "./common/ImageWithFallback";

function FeaturedBanner({ video }) {

  return (
    <section className="group relative h-[300px] overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#20202D] shadow-[0_24px_70px_rgba(0,0,0,0.35)] md:h-[370px]">
      <ImageWithFallback
        src={video.thumbnail}
        fallbackSrc={import.meta.env.VITE_DEFAULT_AVATAR}
        alt={video.title}
        className="absolute inset-0 h-full w-full scale-[1.02] object-cover transition-transform duration-700 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b13] via-[#0b0b13]/85 via-45% to-[#0b0b13]/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b13]/70 via-transparent to-transparent" />

      <div className="relative z-10 flex h-full max-w-xl flex-col justify-center p-6 md:p-10">
        <span className="mb-4 w-fit rounded-full border border-teal-200/15 bg-teal-300/10 px-3 py-1.5 text-[11px] font-bold tracking-[0.18em] text-teal-200 shadow-[0_0_24px_rgba(45,212,191,0.1)]">
          FEATURED VIDEO
        </span>

        <h1 className="text-balance text-3xl font-extrabold leading-tight text-white drop-shadow-lg md:text-5xl">
          {video.title}
        </h1>

        <p className="mt-3 line-clamp-2 max-w-lg text-sm leading-6 text-slate-200/85 md:text-base">
          {video.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/watch/${video._id}`}
            className="wtube-button flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-300 to-cyan-300 px-5 py-3 text-sm font-bold text-[#071312] shadow-[0_8px_28px_rgba(45,212,191,0.2)] hover:from-teal-200 hover:to-cyan-200"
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
