import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import DashboardView from "../components/DashboardLayout";
import Icon from "../components/Icon";
import { useAuth } from "../hooks/useAuth";
import { getHomeForRole } from "../utils/roles";
import { useLanguage } from "../../../i18n/LanguageContext";
import "../styles/dashboard-sections.css";

const SECTIONS = {
  user: {
    profile: { title: "Profile", description: "Account details for your OrthoHow profile.", view: "profile" },
    settings: { title: "Settings", description: "Manage your local display preferences.", view: "settings" },
  },
  doctor: {
    appointments: {
      title: "My Appointments",
      description: "Review upcoming and recent appointments.",
      view: "list",
      items: [
        { time: "10:00 AM", name: "Sarah Mohamed", note: "Routine Checkup", status: "Confirmed" },
        { time: "11:30 AM", name: "Omar Khaled", note: "Braces Adjustment", status: "Confirmed" },
      ],
    },
    patients: {
      title: "Patients",
      description: "Browse the patient list.",
      view: "list",
      items: [
        { name: "Sarah Mohamed", note: "Routine Checkup", status: "Active" },
        { name: "Omar Khaled", note: "Braces Adjustment", status: "Active" },
      ],
    },
    consultations: {
      title: "Consultations",
      description: "Review consultation requests and replies.",
      view: "list",
      items: [
        { name: "Fatima Hassan", note: "Tooth Alignment Inquiry", status: "Pending" },
        { name: "Youssef Nabil", note: "Retainer Review", status: "Replied" },
      ],
    },
    profile: { title: "Profile", description: "Account details for your OrthoHow profile.", view: "profile" },
    settings: { title: "Settings", description: "Manage your local display preferences.", view: "settings" },
  },
  consultant: {
    consultations: {
      title: "Consultations",
      description: "Review consultation requests and replies.",
      view: "list",
      items: [
        { name: "Fatima Hassan", note: "Tooth Alignment Inquiry", status: "Pending" },
        { name: "Youssef Nabil", note: "Retainer Review", status: "Replied" },
      ],
    },
    articles: {
      title: "Articles",
      description: "Browse the example article library.",
      view: "list",
      items: [
        { name: "Orthodontic case review", note: "Clinical reference", status: "Published" },
        { name: "Planning a retainer follow-up", note: "Treatment guide", status: "Published" },
      ],
    },
    experts: {
      title: "Experts",
      description: "Browse example specialist profiles.",
      view: "list",
      items: [
        { name: "Dr. Mona Hassan", note: "General Dentistry", status: "Available" },
        { name: "Dr. Karim Adel", note: "Orthodontics", status: "Available" },
      ],
    },
    profile: { title: "Profile", description: "Account details for your OrthoHow profile.", view: "profile" },
    settings: { title: "Settings", description: "Manage your local display preferences.", view: "settings" },
  },
};

function ProfileSection({ user }) {
  const { t } = useLanguage();
  return (
    <section className="workspace-card">
      <h3>{t("Account details")}</h3>
      <dl className="workspace-details">
        <div><dt>{t("Name")}</dt><dd>{user?.fullName || t("Not provided")}</dd></div>
        <div><dt>{t("Email")}</dt><dd>{user?.email || t("Not provided")}</dd></div>
        <div><dt>{t("Account type")}</dt><dd>{t(user?.role || "Not provided")}</dd></div>
      </dl>
      <p className="workspace-note">{t("Profile editing is unavailable because no profile update API is configured.")}</p>
    </section>
  );
}

function SettingsSection({ preferences, onToggle }) {
  const { t } = useLanguage();
  return (
    <section className="workspace-card">
      <h3>{t("Display preferences")}</h3>
      <label className="workspace-setting">
        <span><strong>{t("Compact row preview")}</strong><small>{t("Preview tighter spacing in list rows below.")}</small></span>
        <input type="checkbox" checked={preferences.compactRows} onChange={() => onToggle("compactRows")} />
      </label>
      <label className="workspace-setting">
        <span><strong>{t("Show welcome card preview")}</strong><small>{t("Show or hide the example welcome card below.")}</small></span>
        <input type="checkbox" checked={preferences.showWelcome} onChange={() => onToggle("showWelcome")} />
      </label>
      <div className={`workspace-setting-preview${preferences.compactRows ? " is-compact" : ""}`}>
        {preferences.showWelcome && <div className="workspace-welcome-preview">{t("Welcome back")} <strong>Dr. Mona Hassan</strong></div>}
        <div className="oh-row-item">
          <span className="oh-avatar oh-avatar--sm">SM</span>
          <div><strong>{t("Sample list row")}</strong><small>{t("Example spacing preview")}</small></div>
          <span className="oh-pill">{t("Active")}</span>
        </div>
      </div>
      <p className="workspace-note">{t("These controls only change this preview; account settings are not connected to a backend.")}</p>
    </section>
  );
}

export default function DashboardSectionPage() {
  const { section } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [preferences, setPreferences] = useState({ compactRows: false, showWelcome: true });
  const roleSections = SECTIONS[user?.role];
  const page = roleSections?.[section];

  useEffect(() => setQuery(""), [section]);

  if (!page) return <Navigate to={getHomeForRole(user?.role) ?? "/login"} replace />;

  const items = page.items?.filter((item) =>
    `${item.name} ${item.note} ${item.status} ${t(item.name)} ${t(item.note)} ${t(item.status)}`
      .toLowerCase().includes(query.trim().toLowerCase())
  ) ?? [];

  function togglePreference(key) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <DashboardView role={user.role} tagline={page.description}>
      <div className={`workspace-section${preferences.compactRows ? " workspace-section--compact" : ""}`}>
        <header className="workspace-heading">
          <div><h2>{t(page.title)}</h2><p>{t(page.description)}</p></div>
          {page.view === "list" && <span className="workspace-demo-badge">{t("Sample data")}</span>}
        </header>

        {page.view === "list" && (
          <section className="oh-list workspace-list">
            <label className="workspace-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t(`Search ${page.title}`)}
                aria-label={t(`Search ${page.title}`)}
              />
            </label>
            {items.length ? items.map((item) => (
              <div className="oh-row-item" key={item.name}>
                <span className="oh-avatar oh-avatar--sm">{item.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
                <div><strong>{item.time ? `${item.time} ` : ""}{t(item.name)}</strong><small>{t(item.note)}</small></div>
                <span className={`oh-pill oh-pill--${item.status.toLowerCase()}`}>{t(item.status)}</span>
                <Icon name="chevron" size={18} />
              </div>
            )) : <p className="workspace-empty">{t("No matching items.")}</p>}
          </section>
        )}
        {page.view === "profile" && <ProfileSection user={user} />}
        {page.view === "settings" && <SettingsSection preferences={preferences} onToggle={togglePreference} />}
      </div>
    </DashboardView>
  );
}
