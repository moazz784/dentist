import { useLanguage } from "./LanguageContext";

export default function LanguageSwitcher() {
  const { language, toggleLanguage, t } = useLanguage();
  const label = language === "en" ? t("Switch language to Arabic") : t("Switch language to English");

  return (
    <button type="button" className="oh-language-button" onClick={toggleLanguage} aria-label={label} title={label}>
      {language === "en" ? "العربية" : "English"}
    </button>
  );
}
