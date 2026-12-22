import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardView from "../../auth/components/DashboardLayout";
import Icon from "../../auth/components/Icon";
import { listLocalCaseDrafts } from "../utils/localCaseDrafts";
import { useLanguage } from "../../../i18n/LanguageContext";
import "../styles/doctor-cases.css";

export default function DoctorCasesPage() {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState("");
  const [drafts] = useState(listLocalCaseDrafts);
  const filteredDrafts = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return drafts;
    return drafts.filter((draft) =>
      [draft.draftId, draft.patientName, draft.caseTitle]
        .some((value) => String(value ?? "").toLowerCase().includes(search))
    );
  }, [drafts, query]);

  return (
    <DashboardView role="doctor" tagline="Review local case drafts and continue working on them.">
      <section className="doctor-cases-page">
        <header className="doctor-cases-heading">
          <div>
            <span className="dental-eyebrow">{t("CASE MANAGEMENT")}</span>
            <h2>{t("Cases")}</h2>
            <p>{t("Search this browser's saved drafts by draft ID, patient name, or case title.")}</p>
          </div>
          <Link className="case-button case-button--primary" to="/new-case?new=1">
            <Icon name="plus" size={18} /> {t("Create new draft")}
          </Link>
        </header>

        <div className="doctor-cases-notice" role="note">
          {t("These are local drafts, not submitted cases. A server Case ID and submitted-case list are unavailable until the case API is connected.")}
        </div>

        <section className="doctor-cases-list">
          <label className="workspace-search">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Search cases by draft ID, patient, or title")}
              aria-label={t("Search cases by draft ID, patient, or title")}
            />
          </label>

          {filteredDrafts.length ? (
            <div className="doctor-case-drafts">
              {filteredDrafts.map((draft) => (
                <Link
                  className="doctor-case-draft"
                  key={draft.draftId}
                  to={`/new-case?draft=${encodeURIComponent(draft.draftId)}`}
                >
                  <span className="doctor-case-draft-icon"><Icon name="file" size={21} /></span>
                  <span className="doctor-case-draft-main">
                    <strong>{draft.caseTitle?.trim() || t("Untitled draft")}</strong>
                    <small>{draft.patientName?.trim() || t("Patient name not added")}</small>
                  </span>
                  <span className="doctor-case-draft-meta">
                    <span className="oh-pill">{t("Local draft")}</span>
                    <code>{draft.draftId}</code>
                    <small>{t("Updated")} {new Date(draft.updatedAt).toLocaleDateString(language)}</small>
                  </span>
                  <Icon name="chevron" size={18} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="doctor-cases-empty">
              <span className="doctor-cases-empty-icon"><Icon name="file" size={24} /></span>
              <h3>{query ? t("No matching drafts") : t("No local drafts yet")}</h3>
              <p>{query ? t("Try a different draft ID, patient name, or title.") : t("Create a draft to record patient information and organize its attachments on this device.")}</p>
              {!query && <Link className="case-button case-button--secondary" to="/new-case?new=1">{t("Create new draft")}</Link>}
            </div>
          )}
        </section>
      </section>
    </DashboardView>
  );
}
