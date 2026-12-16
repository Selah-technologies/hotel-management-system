// Shape ASSUMED from the handbook's RoomType model (Chapter 28: name, description, base_rate,
// max_adults, max_children, amenities, image_urls). The staff app leaves amenities and images out
// because they belong to the public website, which is this app.
// TO BE CONFIRMED WITH MEMBER 2 for the real GET /api/public/room-types response.
// The rate is a number here. The backend may send it as text (it stores exact decimals).
export type RoomType = {
  id: string;
  name: string;
  description?: string | null;
  baseRate: number; // per night. The currency is TO BE CONFIRMED WITH HOTEL
  maxAdults: number;
  maxChildren: number;
  bedConfiguration?: string | null; // for example "King bed"
  amenities: string[]; // lists of text, for example "Wi-Fi"
  imageUrls: string[]; // photos are TO BE CONFIRMED WITH HOTEL. An empty list is normal for now
};