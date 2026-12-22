import { useState } from "react";

// A photo that never shows a broken-image icon: if the file is missing, a designed placeholder appears.
// "variant" picks the placeholder: "hero" (dark with gold glow) or "room" (warm paper pattern).
export function Photo({
  src,
  alt,
  className = "",
  variant = "room",
  children,
}: {
  src?: string | null | undefined;
  alt: string;
  className?: string;
  variant?: "hero" | "room";
  children?: React.ReactNode; // shown on top of the placeholder only (for example an icon)
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt ? `${alt} (photo to come)` : undefined}
        aria-hidden={alt ? undefined : true}
        className={`${variant === "hero" ? "hero-art" : "room-art"} ${className}`}
      >
        {children}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
