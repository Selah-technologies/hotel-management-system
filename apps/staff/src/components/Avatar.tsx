// A small round badge with a person's initials. The colour comes from the name, so the same
// person always gets the same colour. It is decoration (the name is written next to it).
const TONES = [
  "bg-brand/10 text-brand",
  "bg-brass-soft text-amber-900",
  "bg-slate-200 text-slate-800",
  "bg-emerald-100 text-emerald-900",
];

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "?";
  const second = words.length > 1 ? (words[1]?.[0] ?? "") : "";
  return (first + second).toUpperCase();
}

function toneOf(name: string): string {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return TONES[sum % TONES.length] ?? TONES[0] ?? "";
}

type AvatarProps = {
  name: string;
  className?: string;
};

export default function Avatar({ name, className = "size-8 text-xs" }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${toneOf(name)} ${className}`}
    >
      {initialsOf(name)}
    </span>
  );
}
