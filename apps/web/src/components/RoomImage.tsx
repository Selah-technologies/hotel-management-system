import { Icon } from "./Icon";
import { Photo } from "./Photo";

// First photo of a room type, or a designed placeholder. Real photos are TO BE CONFIRMED WITH HOTEL.
export function RoomImage({ src, alt, className = "" }: { src?: string | undefined; alt: string; className?: string }) {
  return (
    <Photo src={src} alt={alt} className={`grid place-items-center text-accent-dark/70 ${className}`}>
      <Icon name="bed" size={36} />
    </Photo>
  );
}
