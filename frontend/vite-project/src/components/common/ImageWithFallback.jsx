import { useState } from "react";

export default function ImageWithFallback({ src, fallbackSrc, alt = "", className = "", ...props }) {
  const [failedSrc, setFailedSrc] = useState("");
  const source = src && src !== failedSrc ? src : fallbackSrc;

  return (
    <img
      {...props}
      src={source || undefined}
      alt={alt}
      className={className}
      onError={() => {
        if (src && src !== fallbackSrc) setFailedSrc(src);
      }}
    />
  );
}
