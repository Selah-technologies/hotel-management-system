import { ApiError } from "../api/client";

// One place that turns an API result into a message a guest can understand.
// The statuses come from handbook Chapter 18 and Chapter 31.
export function describeError(err: unknown): string {
  if (!(err instanceof ApiError)) return "Something went wrong. Please try again.";
  switch (err.status) {
    case 0:
      return "Cannot reach the server. Check your connection and try again.";
    case 401:
      return err.code === "UNKNOWN" ? "Please log in to continue." : err.message;
    case 403:
      return "You are not allowed to do this.";
    case 404:
      return "We could not find what you were looking for.";
    case 409:
      return err.code === "ROOM_NOT_AVAILABLE"
        ? "Sorry, this room was just taken for those dates. Please choose another room or other dates."
        : err.message;
    case 400:
      return err.message === "Request failed" ? "Please check the highlighted fields." : err.message;
    case 422:
      return err.message;
    case 429:
      return "Too many attempts. Please try again in a moment.";
    default:
      return err.status >= 500 ? "The server had a problem. Please try again." : err.message;
  }
}

export function isRoomTaken(err: unknown): boolean {
  return err instanceof ApiError && err.status === 409 && err.code === "ROOM_NOT_AVAILABLE";
}

// A 400 response says which fields were wrong. We accept { field: "message" } or [{ path, message }].
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || err.status !== 400) return {};
  const details = err.details;
  const out: Record<string, string> = {};
  if (Array.isArray(details)) {
    for (const item of details) {
      const path = Array.isArray(item?.path) ? item.path.join(".") : (item?.path ?? item?.field);
      if (path && item?.message) out[String(path)] = String(item.message);
    }
  } else if (details && typeof details === "object") {
    for (const [key, value] of Object.entries(details)) {
      if (typeof value === "string") out[key] = value;
    }
  }
  return out;
}

// After login we send the customer back where they were, but only to a page inside this app.
export function safeNext(next: string | null, fallback = "/"): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
