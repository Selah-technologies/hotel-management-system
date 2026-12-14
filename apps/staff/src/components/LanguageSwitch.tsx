import { LANGUAGE_LABELS, LANGUAGES, useLanguage, useT } from "../i18n/language";

// Two buttons, English and አማርኛ. aria-pressed tells screen readers which one is on.
export default function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  const t = useT();
  return (
    <div
      role="group"
      aria-label={t("layout.language")}
      className="inline-flex overflow-hidden rounded-lg border border-line"
    >
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
          className={`px-3 py-1.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand ${
            language === code ? "bg-brand text-white" : "bg-white text-ink hover:bg-black/5"
          }`}
        >
          {LANGUAGE_LABELS[code]}
        </button>
      ))}
    </div>
  );
}