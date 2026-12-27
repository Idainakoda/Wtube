import ImageWithFallback from "./ImageWithFallback";

export default function Avatar({ src, name = "User", size = "h-10 w-10", className = "" }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";
  const fallback = import.meta.env.VITE_DEFAULT_AVATAR;

  if (src || fallback) {
    return <ImageWithFallback src={src} fallbackSrc={fallback} alt={name} className={`${size} rounded-full bg-slate-800 object-cover ${className}`} />;
  }
  return <span aria-label={name} className={`${size} inline-flex items-center justify-center rounded-full bg-slate-700 text-sm font-semibold ${className}`}>{initials}</span>;
}
