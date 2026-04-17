// select fr / en / it dans la navbar
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const LANGS = ["fr", "en", "it"];

const LANG_LABEL_KEYS = {
  fr: "a11y.langPickFr",
  en: "a11y.langPickEn",
  it: "a11y.langPickIt",
};

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation("common");

  useEffect(() => {
    const raw = i18n.language || "fr";
    const base = raw.split("-")[0];
    document.documentElement.lang = LANGS.includes(base) ? base : "fr";
  }, [i18n.language]);

  return (
    <div className="flex items-center gap-1" role="group" aria-label={t("lang.label")}>
      {LANGS.map((code) => {
        const active = i18n.language === code || i18n.language?.startsWith(`${code}-`);
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
              active
                ? "bg-[var(--accent-light)] text-[var(--accent)]"
                : "text-[var(--text-muted)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"
            }`}
            aria-pressed={active}
            aria-label={t(LANG_LABEL_KEYS[code])}
          >
            {t(`lang.${code}`)}
          </button>
        );
      })}
    </div>
  );
}
