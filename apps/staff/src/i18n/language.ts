import { useCallback, useSyncExternalStore } from "react";
import { am } from "./am";
import { en } from "./en";
import type { MessageKey } from "./en";

export type Language = "en" | "am";
export const LANGUAGES: Language[] = ["en", "am"];

// Each language is written in its own language, so a reader can always find theirs.
export const LANGUAGE_LABELS: Record<Language, string> = { en: "English", am: "አማርኛ" };

const STORAGE_KEY = "hms-language";

function isLanguage(value: string): value is Language {
  return value === "en" || value === "am";
}

// Read the saved choice. Wrapped in try/catch because a browser can block storage.
function readSaved(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && isLanguage(saved)) return saved;
  } catch {
    // storage blocked: use English
  }
  return "en";
}

// A tiny shared "notebook" outside React, the same idea as the sign-in role.
let current: Language = readSaved();
document.documentElement.lang = current;
const listeners = new Set<() => void>();

export function setLanguage(language: Language) {
  current = language;
  document.documentElement.lang = language; // tells the browser and screen readers
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // storage blocked: the choice still works until the page reloads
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
  return current;
}

export function useLanguage(): { language: Language; setLanguage: (language: Language) => void } {
  const language = useSyncExternalStore(subscribe, getSnapshot);
  return { language, setLanguage };
}

type Values = Record<string, string | number>;

// t("login.signIn") gives the text in the chosen language, or English if Amharic has none.
// A text can have blanks: t("some.key", { name: "Abel" }) fills {name}.
export function useT() {
  const { language } = useLanguage();
  return useCallback(
    (key: MessageKey, values?: Values | undefined): string => {
      let text: string = (language === "am" ? am[key] : undefined) ?? en[key];
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    },
    [language],
  );
}