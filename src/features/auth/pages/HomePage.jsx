import { useState } from "react";
import { Link } from "react-router-dom";
import { Tooth } from "../components/Tooth";
import { useLanguage } from "../../../i18n/LanguageContext";
import LanguageSwitcher from "../../../i18n/LanguageSwitcher";
import "../styles/home.css";

const STEPS = [
  {
    number: "01",
    title: "Add patient details",
    text: "Start with the patient's name and the important case details.",
    icon: "01",
  },
  {
    number: "02",
    title: "Attach dental images",
    text: "Select, preview, and organize clinical photos and X-rays.",
    icon: "02",
  },
  {
    number: "03",
    title: "Review before you submit",
    text: "Check the complete case and its attachments before submitting.",
    icon: "03",
  },
];

export default function HomePage() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="oh-home">
      <a className="oh-home-skip" href="#home-content">{t("Skip to content")}</a>
      <header className="oh-home-header">
        <div className="oh-home-header-inner">
          <a className="oh-home-logo" href="#home" onClick={closeMenu} aria-label="OrthoHow">
            <span className="oh-home-logo-mark"><Tooth /></span>
            <span>
              <strong>OrthoHow</strong>
              <small>{t("Dental Care. Smarter Together.")}</small>
            </span>
          </a>

          <nav id="oh-home-navigation" className={`oh-home-nav${menuOpen ? " is-open" : ""}`} aria-label={t("Main")}>
            <div className="oh-home-nav-links">
              <a href="#home" onClick={closeMenu}>{t("Home")}</a>
              <a href="#blogs" onClick={closeMenu}>{t("Blogs")}</a>
              <a href="#courses" onClick={closeMenu}>{t("Courses")}</a>
              <a href="#aboutUs" onClick={closeMenu}>{t("About Us")}</a>
              <a href="#howItWorks" onClick={closeMenu}>{t("How It Works")}</a>
            </div>
            <div className="oh-home-auth-links">
              <Link to="/login" onClick={closeMenu}>{t("Log in")}</Link>
              <Link className="oh-home-nav-signup" to="/register" onClick={closeMenu}>
                {t("Sign up")}
              </Link>
            </div>
          </nav>

          <LanguageSwitcher />
          <button
            type="button"
            className="oh-home-menu-toggle"
            aria-label={t(menuOpen ? "Close navigation" : "Open navigation")}
            aria-controls="oh-home-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <main id="home-content">
        <section className="oh-home-hero" id="home">
          <div className="oh-home-shell oh-home-hero-grid">
            <div className="oh-home-hero-copy">
              <span className="oh-home-kicker">{t("Designed for thoughtful dental care")}</span>
              <h1>
                {t("Your dental cases, moving forward.")}
                <span>{t("Clinical insight for confident decisions.")}</span>
              </h1>
              <p>
                {t("OrthoHow brings your case details and dental imaging into one clear workspace, designed for dental professionals.")}
              </p>
              <div className="oh-home-hero-actions">
                <Link className="oh-home-button oh-home-button--light" to="/register">
                  {t("Create your account")} <span aria-hidden="true">↗</span>
                </Link>
                <a className="oh-home-button oh-home-button--outline" href="#howItWorks">
                  {t("Explore how it works")}
                </a>
              </div>
              <div className="oh-home-highlights" aria-label={t("Platform highlights")}>
                <span><i aria-hidden="true">✓</i>{t("Case workspace")}</span>
                <span><i aria-hidden="true">✓</i>{t("Upload-ready")}</span>
                <span><i aria-hidden="true">✓</i>{t("Arabic & English")}</span>
              </div>
            </div>

            <div className="oh-home-visual" aria-hidden="true">
              <div className="oh-home-visual-orbit oh-home-visual-orbit--one" />
              <div className="oh-home-visual-orbit oh-home-visual-orbit--two" />
              <div className="oh-home-tooth">
                <Tooth />
                <span className="oh-home-tooth-spark oh-home-tooth-spark--one" />
                <span className="oh-home-tooth-spark oh-home-tooth-spark--two" />
              </div>
              <div className="oh-home-preview-card">
                <div className="oh-home-preview-heading">
                  <span>{t("CASE WORKSPACE")}</span>
                  <span className="oh-home-preview-dot" />
                </div>
                <div className="oh-home-preview-content">
                  <div className="oh-home-preview-icon"><Tooth /></div>
                  <div className="oh-home-preview-lines">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div className="oh-home-preview-tags">
                  <span>{t("Case details")}</span>
                  <span>{t("Attachments")}</span>
                </div>
              </div>
              <div className="oh-home-floating-label oh-home-floating-label--top">
                <span className="oh-home-label-icon">✦</span>
                <span>{t("Thoughtful case review")}</span>
              </div>
              <div className="oh-home-floating-label oh-home-floating-label--bottom">
                <span className="oh-home-label-check">✓</span>
                <span>{t("Images & X-rays")}</span>
              </div>
            </div>
          </div>
          <a className="oh-home-scroll-cue" href="#howItWorks" aria-label={t("Explore how it works")}>
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        <section className="oh-home-how oh-home-section" id="howItWorks">
          <div className="oh-home-shell">
            <header className="oh-home-section-heading">
              <span className="oh-home-section-kicker">{t("A clear workflow")}</span>
              <h2>{t("Three steps to a clearer case")}</h2>
              <p>{t("Organize the details, images and X-rays of a case in one place, then review everything before submission.")}</p>
            </header>
            <div className="oh-home-steps">
              {STEPS.map((step) => (
                <article className="oh-home-step-card" key={step.number}>
                  <span className="oh-home-step-number">{step.icon}</span>
                  <h3>{t(step.title)}</h3>
                  <p>{t(step.text)}</p>
                </article>
              ))}
            </div>
            <div className="oh-home-section-action">
              <Link className="oh-home-button oh-home-button--teal" to="/register">
                {t("Get started")} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="oh-home-resources oh-home-section" aria-label={t("Learning resources")}>
          <div className="oh-home-shell oh-home-resource-grid">
            <article className="oh-home-resource-card" id="blogs">
              <span className="oh-home-resource-icon" aria-hidden="true">Aa</span>
              <span className="oh-home-section-kicker">{t("Clinical insights")}</span>
              <h2>{t("Blogs and case notes")}</h2>
              <p>{t("Short, practical reading for dental professionals.")}</p>
              <span className="oh-home-coming-soon">{t("Articles are being prepared.")}</span>
            </article>
            <article className="oh-home-resource-card oh-home-resource-card--teal" id="courses">
              <span className="oh-home-resource-icon" aria-hidden="true">↗</span>
              <span className="oh-home-section-kicker">{t("Learning")}</span>
              <h2>{t("Courses for growing expertise")}</h2>
              <p>{t("Structured learning resources for every stage of your practice.")}</p>
              <span className="oh-home-coming-soon">{t("Courses are coming soon.")}</span>
            </article>
          </div>
        </section>

        <section className="oh-home-about oh-home-section" id="aboutUs">
          <div className="oh-home-shell oh-home-about-inner">
            <div>
              <span className="oh-home-section-kicker">{t("About OrthoHow")}</span>
              <h2>{t("A more organized path from case details to clinical review.")}</h2>
            </div>
            <div>
              <p>{t("OrthoHow is a bilingual frontend workspace for organizing dental case information and attachments.")}</p>
              <Link className="oh-home-text-link" to="/register">
                {t("Create an account to explore the platform.")} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="oh-home-footer">
        <div className="oh-home-shell oh-home-footer-inner">
          <a className="oh-home-footer-brand" href="#home"><span>OrthoHow</span> · {t("Dental Care. Smarter Together.")}</a>
          <div className="oh-home-footer-links">
            <a href="#blogs">{t("Blogs")}</a>
            <a href="#courses">{t("Courses")}</a>
            <Link to="/login">{t("Log in")}</Link>
            <Link to="/register">{t("Sign up")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
