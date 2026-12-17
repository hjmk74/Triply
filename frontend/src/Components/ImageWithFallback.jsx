import { useEffect, useState } from "react";

function ImageWithFallback({
  src,
  alt = "",
  className = "",
  fallbackClassName = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}) {
  const [hasFailed, setHasFailed] = useState(false);
  const hasSource = typeof src === "string" && src.trim().length > 0;

  useEffect(() => {
    setHasFailed(false);
  }, [src]);

  if (!hasSource || hasFailed) {
    return (
      <div
        role="img"
        aria-label={alt ? `${alt} image unavailable` : "Image unavailable"}
        className={`flex items-center justify-center bg-slate-100 text-sm text-slate-400 ${fallbackClassName || className}`}
      >
        <span aria-hidden="true">Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={() => setHasFailed(true)}
    />
  );
}

export default ImageWithFallback;
