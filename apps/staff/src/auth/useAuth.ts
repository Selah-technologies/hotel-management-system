import { useMemo, useSyncExternalStore } from "react";
import type { CurrentUser, StaffRole } from "./types";
import { buildUser, isStaffRole } from "./standInUser";

const STORAGE_KEY = "hms-demo-role";
const SIGNED_OUT = "SIGNED_OUT";
const DEFAULT_ROLE: StaffRole = "RECEPTIONIST";

// Read the role saved in this browser tab (survives F5, disappears when the tab closes).
// Wrapped in try/catch because a browser can block storage.
function readSavedRole(): StaffRole | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved === SIGNED_OUT) return null;
    if (saved && isStaffRole(saved)) return saved;
  } catch {
    // storage blocked: use the default
  }
  return DEFAULT_ROLE;
}

// A tiny shared "notebook" that lives outside React.
let currentRole: StaffRole | null = readSavedRole();
const listeners = new Set<() => void>();

function setRole(role: StaffRole | null) {
  currentRole = role;
  try {
    sessionStorage.setItem(STORAGE_KEY, role ?? SIGNED_OUT);
  } catch {
    // storage blocked: the role still works until the page reloads
  }
  listeners.forEach((listener) => listener()); // tell every screen reading it
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return currentRole;
}

// For plain functions (not components) that cannot use a hook, such as the sample API.
// TEMPORARY, like the rest of this file.
export function getCurrentUser(): CurrentUser | null {
  return currentRole ? buildUser(currentRole) : null;
}

// TEMPORARY: a demo sign-in with no password.
// Later this reads the signed-in user from GET /api/auth/me (needs Member 2's contract).
export function useAuth(): {
  user: CurrentUser | null;
  signInAs: (role: StaffRole) => void;
  signOut: () => void;
} {
  const role = useSyncExternalStore(subscribe, getSnapshot);
  const user = useMemo(() => (role ? buildUser(role) : null), [role]);
  return { user, signInAs: setRole, signOut: () => setRole(null) };
}