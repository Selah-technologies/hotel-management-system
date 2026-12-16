import { Icon } from "./Icon";

// Shows the first photo of a room type, or a neutral placeholder. Real photos are TO BE CONFIRMED WITH HOTEL.
export function RoomImage({ src, alt, className = "" }: { src?: string | undefined; alt: string; className?: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
  return (
    <div
      role="img"
      aria-label={`${alt} (photo to come)`}
      className={`grid place-items-center bg-gradient-to-br from-accent-soft to-line text-accent-dark ${className}`}
    >
      <Icon name="image" size={34} />
    </div>
  );
}
