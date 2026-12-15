type LogoMarkProps = {
  className?: string;
  markColor?: string; // the colour of the "M" (white by default)
};

// SAMPLE logo: a rounded square with an "M" made of two peaks, like a roofline.
// The square takes its colour from the text colour around it, so it works on light or dark backgrounds.
// It is only decoration (the hotel name is written next to it), so it is hidden from screen readers.
export function LogoMark({ className = "size-8", markColor = "#ffffff" }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="9" fill="currentColor" />
      <path
        d="M11 29V13l9 9 9-9v16"
        fill="none"
        stroke={markColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
