import { Link } from "react-router-dom";
import Icon from "./Icon";
import { Tooth, ToothHero } from "./Tooth";
import { S } from "../utils/strings";
import { useLanguage } from "../../../i18n/LanguageContext";
import LanguageSwitcher from "../../../i18n/LanguageSwitcher";
import ThemeSwitcher from "../../../i18n/ThemeSwitcher";
import "../styles/auth.css";

export default function AuthLayout({ title, subtitle, panelTitle, panelText, align = "center", ring = false, back = false, children }) {
  const { t } = useLanguage();
  return (
    <div className="oh-auth">
      <aside className="oh-brand">
        <div className="oh-logo">
          <Tooth className="oh-logo-mark" />
          <div><strong>{S.brand.name}</strong><small>{t(S.brand.tagline)}</small></div>
        </div>
        <div className="oh-brand-copy">
          <h2>{t(panelTitle)}</h2>
          <p>{t(panelText)}</p>
        </div>
        <ToothHero ring={ring} />
      </aside>
      <main className="oh-main">
        <Tooth className="oh-watermark" />
        <div className="oh-card">
          <div className="oh-auth-tools">
            <LanguageSwitcher />
            <ThemeSwitcher />
            {back && <Link className="oh-back" to="/login"><Icon name="back" size={18} className="oh-directional-icon" /> {t(S.forgot.back)}</Link>}
          </div>
          <header className={`oh-head oh-head--${align}`}>
            <h1>{t(title)}</h1>
            {subtitle && <p className="oh-subtitle">{t(subtitle)}</p>}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
