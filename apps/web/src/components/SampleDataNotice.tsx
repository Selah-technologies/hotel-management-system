import { USE_SAMPLE_DATA } from "../config";

// A thin bar shown while the web app uses invented sample data. It disappears when USE_SAMPLE_DATA = false.
export function SampleDataNotice() {
  if (!USE_SAMPLE_DATA) return null;
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-night-soft">
      Sample data: rooms, prices and bookings on this site are invented for testing. Demo login: demo@example.com / password123
    </div>
  );
}
