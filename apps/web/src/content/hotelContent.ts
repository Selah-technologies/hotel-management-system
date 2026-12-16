// Static content for the Facilities, Gallery and About pages. ALL TO BE CONFIRMED WITH HOTEL
// (handbook, Appendix A). The handbook wireframe shows these four facilities as examples only.
// When the hotel answers: replace the lists below, then set CONTENT_CONFIRMED = true in config.ts.

export type FacilityIcon = "restaurant" | "wifi" | "parking" | "spa";

export type Facility = {
  name: string;
  icon: FacilityIcon;
  description?: string;
};

export const FACILITIES: Facility[] = [
  { name: "Restaurant", icon: "restaurant" },
  { name: "Wi-Fi", icon: "wifi" },
  { name: "Parking", icon: "parking" },
  { name: "Spa", icon: "spa" },
];

// Photos for the Gallery page. Empty until the hotel supplies photos.
export const GALLERY: { src: string; alt: string }[] = [];

// Text for the About page. null until the hotel provides it.
export const ABOUT_TEXT: string | null = null;
