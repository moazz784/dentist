import Icon from "./Icon";
import { Tooth } from "./Tooth";
import { useAuth } from "../hooks/useAuth";
import { NavLink } from "react-router-dom";
import { ROLE_HOME, ROLES } from "../utils/roles";
import { S } from "../utils/strings";
import { useLanguage } from "../../../i18n/LanguageContext";
import LanguageSwitcher from "../../../i18n/LanguageSwitcher";
import "../styles/auth.css";
import "../styles/dashboard.css";

const NAV = {
  user: [["home", "Dashboard", ROLE_HOME[ROLES.USER]], ["user", "Profile", "/account/profile"], ["gear", "Settings", "/account/settings"]],
  doctor: [
    ["home", "Dashboard", ROLE_HOME[ROLES.DOCTOR]],
    ["calendar", "My Appointments", "/doctor/appointments"],
    ["people", "Patients", "/doctor/patients"],
    ["chat", "Consultations", "/doctor/consultations"],
    ["user", "Profile", "/doctor/profile"],
    ["gear", "Settings", "/doctor/settings"],
  ],
  consultant: [
    ["home", "Dashboard", ROLE_HOME[ROLES.CONSULTANT]],
    ["chat", "Consultations", "/consultant/consultations"],
    ["file", "Articles", "/consultant/articles"],
    ["people", "Experts", "/consultant/experts"],
    ["user", "Profile", "/consultant/profile"],
    ["gear", "Settings", "/consultant/settings"],
  ],
};
const initials = (n = "") => n.replace(/^Dr\.?\s*/i, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// Shared shell + view for both account types. Numbers and rows passed in are SAMPLE DATA.
export default function DashboardView({ role, tagline, stats = [], listTitle, rows = [], children, className = "" }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  return (
    <div className={`oh-dash${className ? ` ${className}` : ""}`}>
      <aside className="oh-side">
        <div className="oh-side-logo"><Tooth className="oh-logo-mark" /><span>{S.brand.name}</span></div>
        <nav aria-label={t("Main")}>
          {NAV[role].map(([icon, label, to]) => (
            <NavLink key={label} to={to} end={to === ROLE_HOME[role]} aria-label={t(label)} className={({ isActive }) => `oh-nav${isActive ? " is-active" : ""}`}>
            <Icon name={icon} /><span>{t(label)}</span>
            </NavLink>
          ))}
          <NavLink to="/dental-images" end aria-label={t("Dental Images & X-rays")} className={({ isActive }) => `oh-nav${isActive ? " is-active" : ""}`}>
            <Icon name="image" /><span>{t("Dental Images & X-rays")}</span>
          </NavLink>
          {[ROLES.DOCTOR, ROLES.CONSULTANT].includes(role) && (
            <NavLink to="/new-case" end aria-label={t("New medical case")} className={({ isActive }) => `oh-nav${isActive ? " is-active" : ""}`}>
              <Icon name="file" /><span>{t("New medical case")}</span>
            </NavLink>
          )}
        </nav>
        <button type="button" className="oh-nav oh-nav--out" onClick={logout}><Icon name="logout" /><span>{t(S.home.logout)}</span></button>
      </aside>
      <div className="oh-dash-main">
        <header className="oh-top">
          <Icon name="menu" />
          <label className="oh-search"><Icon name="search" size={18} /><input placeholder={t("Search...")} aria-label={t("Search...")} /></label>
          <Icon name="bell" className="oh-top-bell" />
          <LanguageSwitcher />
          <span className="oh-avatar" title={user?.fullName}>{initials(user?.fullName)}</span>
        </header>
        <main className="oh-dash-body">
          <section className="oh-welcome">
            <div><h1>{t("Welcome")}, {user?.fullName} <span aria-hidden="true">👋</span></h1><p>{t(tagline)}</p></div>
            <Tooth className="oh-welcome-tooth" />
          </section>
          {children ?? (
            <>
              <section className="oh-stats">
                {stats.map((s) => (
                  <div className="oh-stat" key={s.label}><span className="oh-stat-ico"><Icon name={s.icon} size={22} /></span><strong>{t(String(s.value))}</strong><span>{t(s.label)}</span></div>
                ))}
              </section>
              <section className="oh-list">
                <h2>{t(listTitle)}</h2>
                {rows.map((r) => (
                  <div className="oh-row-item" key={r.name}>
                    <span className="oh-avatar oh-avatar--sm">{initials(r.name)}</span>
                    <div><strong>{r.time ? `${r.time} ` : ""}{t(r.name)}</strong><small>{t(r.note)}</small></div>
                    <span className={`oh-pill oh-pill--${r.status.toLowerCase()}`}>{t(r.status)}</span>
                    <Icon name="chevron" size={18} />
                  </div>
                ))}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
