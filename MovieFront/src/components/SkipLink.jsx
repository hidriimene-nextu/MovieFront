import { useTranslation } from "react-i18next";

// lien tout en haut pour sauter la nav au clavier
export default function SkipLink() {
  const { t } = useTranslation("common");
  return (
    <a href="#main-content" className="skip-link">
      {t("a11y.skipToContent")}
    </a>
  );
}
