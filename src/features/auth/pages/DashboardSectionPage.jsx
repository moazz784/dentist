import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import DashboardView from "../components/DashboardLayout";
import Icon from "../components/Icon";
import { useAuth } from "../hooks/useAuth";
import { getHomeForRole } from "../utils/roles";
import { useLanguage } from "../../../i18n/LanguageContext";
import ThemeSwitcher from "../../../i18n/ThemeSwitcher";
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
      title: "Consultation requests",
      description: "Review consultation requests and their current status.",
      view: "workflow",
      workflowNote: "Consultation requests are not connected to a server. No request or payment is created from this page.",
      workflowDetails: [
        "A request requires a saved case and the confirmed mandatory attachment categories.",
        "The consultant receives a request only after the payment provider confirms payment.",
        "Packages and prices have not been configured.",
      ],
      action: { label: "Open cases", to: "/doctor/cases" },
    },
    "consultation-request": {
      title: "Request consultation",
      description: "Prepare a consultation request for a saved case.",
      view: "workflow",
      workflowNote: "Request creation is disabled until the case API, mandatory file rules, package prices, and payment contract are provided.",
      workflowDetails: [
        "Local drafts can be saved without charge on this device.",
        "Panoramic and cephalometric radiographs are kept in separate attachment categories.",
        "No request is sent and no payment is attempted from this interface.",
      ],
      action: { label: "Open cases", to: "/doctor/cases" },
    },
    payments: {
      title: "Payments",
      description: "Review consultation payment status.",
      view: "workflow",
      workflowNote: "The payment provider and transaction API are not configured. This page never reports a payment as successful.",
      workflowDetails: [
        "Payment status must come from the backend, not from a browser-only confirmation.",
        "The same request and payment attempt must be resumed after a refresh.",
        "No payment or transaction has been created.",
      ],
    },
    chat: {
      title: "Consultation chat",
      description: "Continue the conversation attached to a consultation.",
      view: "workflow",
      workflowNote: "Chat messages cannot be loaded or sent until an authenticated consultation-chat API is available.",
      workflowDetails: [
        "Each consultation needs its own conversation identifier.",
        "Expired question windows must leave the conversation read-only.",
        "No sample messages are shown as real conversations.",
      ],
    },
    "treatment-plan": {
      title: "Treatment plan",
      description: "Review the plan for a consultation.",
      view: "workflow",
      workflowNote: "Treatment plans are not connected to a backend and cannot be loaded from this page.",
      workflowDetails: [
        "Draft plans and submitted plans must remain separate states.",
        "A submitted plan must be confirmed by the server before it is shown as delivered.",
      ],
    },
    "follow-ups": {
      title: "Follow-ups",
      description: "Review follow-up availability for each case.",
      view: "workflow",
      workflowNote: "Follow-up balances and expiry dates must be loaded from the server; no balance is estimated in the browser.",
      workflowDetails: [
        "Each case has its own follow-up balance.",
        "A consultant request for more information does not consume follow-up credit.",
      ],
    },
    profile: { title: "Profile", description: "Account details for your OrthoHow profile.", view: "profile" },
    settings: { title: "Settings", description: "Manage your local display preferences.", view: "settings" },
  },
  consultant: {
    requests: {
      title: "Pending requests",
      description: "Review consultation requests assigned to you.",
      view: "workflow",
      workflowNote: "Pending requests are unavailable until the authenticated consultant request API is connected.",
      workflowDetails: [
        "A request should appear only after the payment provider confirms payment.",
        "No mock requests are presented as actual patient cases.",
      ],
    },
    "case-details": {
      title: "Case details",
      description: "Review the patient and attachment information for a request.",
      view: "workflow",
      workflowNote: "Case details require a server-provided consultation and case identifier.",
      workflowDetails: [
        "Each attachment category is handled independently.",
        "No patient records are available in this frontend repository.",
      ],
    },
    chat: {
      title: "Consultation chat",
      description: "Communicate with the requesting doctor.",
      view: "workflow",
      workflowNote: "Chat is unavailable until the backend defines message loading, sending, and authorization.",
      workflowDetails: [
        "Each request must have its own conversation.",
        "Read-only access after the question window expires is a server-enforced state.",
      ],
    },
    "request-more-info": {
      title: "Request more information",
      description: "Ask the doctor for missing case details.",
      view: "workflow",
      workflowNote: "No request-for-information message can be sent until the consultation API is available.",
      workflowDetails: [
        "A request for more information must not consume follow-up credit.",
        "The doctor and consultant need to see the same server-confirmed request status.",
      ],
    },
    "plan-editor": {
      title: "Treatment plan editor",
      description: "Prepare a treatment plan for review.",
      view: "workflow",
      workflowNote: "Plan editing is unavailable until the case data and plan-save API are provided.",
      workflowDetails: [
        "Draft Plan and Submitted Plan are separate states.",
        "A plan is not delivered until the server confirms submission.",
      ],
    },
    "submit-plan": {
      title: "Submit treatment plan",
      description: "Deliver a reviewed plan to the doctor.",
      view: "workflow",
      workflowNote: "Plan submission is disabled because no treatment-plan endpoint or response contract exists.",
      workflowDetails: [
        "Submitting must preserve the plan and its status across refreshes.",
        "No success message is shown without server confirmation.",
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
      <div className="workspace-setting workspace-theme-setting">
        <span><strong>{t("Theme")}</strong><small>{t("Choose a light or dark appearance for the whole site.")}</small></span>
        <ThemeSwitcher />
      </div>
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

function WorkflowSection({ page }) {
  const { t } = useLanguage();
  return (
    <section className="workspace-card workspace-workflow-card">
      <div className="workspace-workflow-status">
        <Icon name="info" size={20} />
        <strong>{t("Backend connection required")}</strong>
      </div>
      <p className="workspace-workflow-note">{t(page.workflowNote)}</p>
      {page.workflowDetails?.length > 0 && (
        <ul className="workspace-workflow-list">
          {page.workflowDetails.map((detail) => <li key={detail}>{t(detail)}</li>)}
        </ul>
      )}
      {page.action && (
        <Link className="case-button case-button--secondary workspace-workflow-action" to={page.action.to}>
          {t(page.action.label)}
        </Link>
      )}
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
        {page.view === "workflow" && <WorkflowSection page={page} />}
      </div>
    </DashboardView>
  );
}
