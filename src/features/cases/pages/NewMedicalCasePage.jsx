import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Alert from "../../auth/components/Alert";
import DashboardView from "../../auth/components/DashboardLayout";
import Icon from "../../auth/components/Icon";
import TextField from "../../auth/components/TextField";
import { useAuth } from "../../auth/hooks/useAuth";
import { parseApiError } from "../../auth/utils/errors";
import { focusFirstError } from "../../auth/utils/focusFirstError";
import { hasMedicalCaseErrors, validateMedicalCase } from "../utils/medicalCaseValidation";
import FileUploadSection from "../../uploads/components/FileUploadSection";
import ImagePreviewModal from "../../uploads/components/ImagePreviewModal";
import { ACCEPTED_FORMATS_LABEL, getConfiguredMaxFileSizeBytes } from "../../uploads/utils/uploadValidation";
import {
  activateLocalCaseDraft,
  createLocalCaseDraft,
  getLocalCaseDraft,
  getOrCreateActiveLocalDraft,
  saveLocalCaseDraft,
} from "../utils/localCaseDrafts";
import { useLanguage } from "../../../i18n/LanguageContext";
import "../../uploads/styles/dental-upload.css";
import "../styles/new-medical-case.css";

const STEPS = ["Patient", "Case details", "Attachments", "Review"];
const FILE_ACCEPT = ".jpg,.jpeg,.png,.webp";
const FILE_CATEGORIES = [
  { id: "facial-photos", title: "Facial photographs", description: "Front, profile, and smile photographs for this case." },
  { id: "intraoral-photos", title: "Intraoral photographs", description: "Intraoral photographs for clinical review." },
  { id: "panoramic-xray", title: "Panoramic X-ray", description: "Panoramic radiograph. This category is separate from cephalometric X-rays." },
  { id: "cephalometric-xray", title: "Cephalometric X-ray", description: "Cephalometric radiograph. A panoramic image does not fill this category." },
  { id: "additional-records", title: "Additional records", description: "Other supporting records for this case." },
];

function readDraftFromLocation(search) {
  const params = new URLSearchParams(search);
  if (params.get("new") === "1") return createLocalCaseDraft();

  const requestedId = params.get("draft");
  const requestedDraft = requestedId ? getLocalCaseDraft(requestedId) : null;
  const draft = requestedDraft ?? (requestedId ? null : getOrCreateActiveLocalDraft());
  if (draft) {
    activateLocalCaseDraft(draft.draftId);
    return draft;
  }
  return createLocalCaseDraft();
}

function formValuesFromDraft(draft) {
  return {
    patientName: draft.patientName ?? "",
    caseTitle: draft.caseTitle ?? "",
    chiefComplaint: draft.chiefComplaint ?? "",
    medicalHistory: draft.medicalHistory ?? "",
    description: draft.description ?? "",
  };
}

function ReviewAttachments({ title, files, onPreview }) {
  const { t } = useLanguage();
  return (
    <section className="case-review-card">
      <h3>{title}</h3>
      {files.length ? (
        <ul className="case-review-files">
          {files.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="case-review-preview"
                onClick={() => onPreview(item)}
                disabled={!item.previewUrl}
                aria-label={`${t("Preview")} ${item.file.name}`}
              >
                {item.previewUrl ? <img src={item.previewUrl} alt="" /> : <Icon name="image" />}
              </button>
              <span title={item.file.name}>{item.file.name}</span>
            </li>
          ))}
        </ul>
      ) : <p className="case-review-empty">{t("No files added.")}</p>}
    </section>
  );
}

export default function NewMedicalCasePage({ submitCase }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [localDraft, setLocalDraft] = useState(() => readDraftFromLocation(location.search));
  const searchInitialized = useRef(location.search);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(0);
  const [draft, setDraft] = useState(() => formValuesFromDraft(localDraft));
  const [fieldErrors, setFieldErrors] = useState({});
  const [attachments, setAttachments] = useState({});
  const [previewFile, setPreviewFile] = useState(null);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [draftSaveState, setDraftSaveState] = useState("saved");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const maxFileSizeBytes = getConfiguredMaxFileSizeBytes();

  useEffect(() => {
    if (searchInitialized.current === location.search) return;
    searchInitialized.current = location.search;
    const nextDraft = readDraftFromLocation(location.search);
    setLocalDraft(nextDraft);
    setDraft(formValuesFromDraft(nextDraft));
    setAttachments({});
    setFieldErrors({});
    setSubmissionStatus(null);
    setActiveStep(0);
    setFurthestStep(0);
    setSubmitted(false);
  }, [location.search]);

  useEffect(() => {
    setDraftSaveState("saving");
    const timeout = window.setTimeout(() => {
      setDraftSaveState(saveLocalCaseDraft({ ...localDraft, ...draft }) ? "saved" : "error");
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [draft, localDraft]);

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setSubmissionStatus(null);
  }

  function validateStep(step) {
    const allErrors = validateMedicalCase(draft);
    if (step === 0) return { patientName: allErrors.patientName };
    if (step === 1) return {
      caseTitle: allErrors.caseTitle,
      chiefComplaint: allErrors.chiefComplaint,
      description: allErrors.description,
    };
    return {};
  }

  function continueToNextStep() {
    const errors = validateStep(activeStep);
    setFieldErrors(errors);
    if (hasMedicalCaseErrors(errors)) {
      focusFirstError(errors, ["patientName", "caseTitle", "chiefComplaint", "description"]);
      return;
    }

    const nextStep = Math.min(activeStep + 1, STEPS.length - 1);
    setActiveStep(nextStep);
    setFurthestStep((current) => Math.max(current, nextStep));
    setSubmissionStatus(null);
  }

  function goToStep(step) {
    if (step <= furthestStep && !submitting && !submitted) {
      setActiveStep(step);
      setFieldErrors({});
      setSubmissionStatus(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting || submitted) return;

    const errors = validateMedicalCase(draft);
    setFieldErrors(errors);
    if (hasMedicalCaseErrors(errors)) {
      const firstInvalidStep = errors.patientName ? 0 : 1;
      setActiveStep(firstInvalidStep);
      requestAnimationFrame(() => focusFirstError(errors, ["patientName", "caseTitle", "chiefComplaint", "description"]));
      setSubmissionStatus({ kind: "error", message: "Complete the required fields before submitting." });
      return;
    }
    if (!submitCase) {
      setSubmissionStatus({
        kind: "error",
        message: "Case submission is unavailable because the backend case endpoint and request contract are not configured.",
      });
      return;
    }

    setSubmitting(true);
    setSubmissionStatus(null);
    try {
      await submitCase({
        draft: { ...draft, patientName: draft.patientName.trim(), caseTitle: draft.caseTitle.trim(), chiefComplaint: draft.chiefComplaint.trim(), description: draft.description.trim() },
        dentalImages: attachments["intraoral-photos"]?.map((item) => item.file) ?? [],
        xRays: [
          ...(attachments["panoramic-xray"] ?? []),
          ...(attachments["cephalometric-xray"] ?? []),
        ].map((item) => item.file),
        attachments: Object.fromEntries(
          Object.entries(attachments).map(([category, files]) => [category, files.map((item) => item.file)])
        ),
      });
      setSubmitted(true);
      setSubmissionStatus({ kind: "success", message: "The server confirmed that the case was submitted." });
    } catch (error) {
      setSubmissionStatus({ kind: "error", message: parseApiError(error).message });
    } finally {
      setSubmitting(false);
    }
  }

  function saveDraftNow() {
    const saved = saveLocalCaseDraft({ ...localDraft, ...draft });
    setDraftSaveState(saved ? "saved" : "error");
    setSubmissionStatus({
      kind: saved ? "info" : "error",
      message: saved
        ? "Draft saved on this device. This is not a server Case ID."
        : "This browser could not save the draft. Check available local storage and try again.",
    });
  }

  return (
    <DashboardView
      role={user?.role ?? "doctor"}
      tagline="Create a complete dental case for clinical review."
      className="oh-dash--dental oh-dash--case"
    >
      <div className="case-workflow">
        <header className="case-page-heading">
          <div>
            <span className="dental-eyebrow">{t("CASE MANAGEMENT")}</span>
            <h2>{t("New medical case")}</h2>
            <p>{t("Add patient details, describe the case, then review attachments before submission.")}</p>
          </div>
          <div className="case-local-id">
            <span>{t("Local draft ID")}</span>
            <code>{localDraft.draftId}</code>
            <small role="status">{t(draftSaveState === "saving" ? "Saving local draft…" : draftSaveState === "saved" ? "Saved on this device" : "Could not save this draft")}</small>
          </div>
        </header>

        <nav className="case-stepper" aria-label={t("Medical case submission steps")}>
          {STEPS.map((label, index) => (
            <button
              key={label}
              type="button"
              className={`case-step${index === activeStep ? " is-active" : ""}${index < activeStep ? " is-complete" : ""}`}
              aria-current={index === activeStep ? "step" : undefined}
              disabled={index > furthestStep || submitting || submitted}
              onClick={() => goToStep(index)}
            >
              <span className="case-step-number">{index < activeStep ? <Icon name="check" size={16} /> : index + 1}</span>
              <span>{t(label)}</span>
            </button>
          ))}
        </nav>

        {submissionStatus && <Alert kind={submissionStatus.kind}>{submissionStatus.message}</Alert>}
        {!maxFileSizeBytes && (
          <div className="dental-config-note" role="note">
            {t("The backend file-size limit is not documented. Attachments are validated against the configured limit when")}
            <code> VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB </code> {t("is set.")}
          </div>
        )}
        <div className="case-local-note" role="note">
          {t("Draft text is saved in this browser. Selected files stay in memory and must be selected again after a refresh.")}
        </div>

        <form className="case-form-card" onSubmit={handleSubmit} noValidate>
          <section className="case-step-panel" hidden={activeStep !== 0} aria-labelledby="case-patient-heading">
            <div className="case-section-heading">
              <span className="case-section-icon"><Icon name="user" /></span>
              <div>
                <h3 id="case-patient-heading">{t("Patient information")}</h3>
                <p>{t("Enter the patient's name for this case.")}</p>
              </div>
            </div>
            <TextField
              id="patientName"
              name="patientName"
              label={t("Patient name")}
              icon="user"
              autoComplete="off"
              value={draft.patientName}
              onChange={updateDraft}
              error={fieldErrors.patientName}
              required
            />
          </section>

          <section className="case-step-panel" hidden={activeStep !== 1} aria-labelledby="case-details-heading">
            <div className="case-section-heading">
              <span className="case-section-icon"><Icon name="file" /></span>
              <div>
                <h3 id="case-details-heading">{t("Case details")}</h3>
                <p>{t("Describe the reason for the case and relevant clinical details.")}</p>
              </div>
            </div>
            <TextField
              id="caseTitle"
              name="caseTitle"
              label={t("Case title")}
              icon="file"
              value={draft.caseTitle}
              onChange={updateDraft}
              error={fieldErrors.caseTitle}
              required
            />
            <div className={`case-textarea-field${fieldErrors.chiefComplaint ? " has-error" : ""}`}>
              <label htmlFor="chiefComplaint">{t("Patient chief complaint")} <span aria-hidden="true">*</span></label>
              <textarea
                id="chiefComplaint"
                name="chiefComplaint"
                rows="3"
                value={draft.chiefComplaint}
                onChange={updateDraft}
                aria-invalid={fieldErrors.chiefComplaint ? "true" : undefined}
                aria-describedby={fieldErrors.chiefComplaint ? "chief-complaint-error" : undefined}
                placeholder={t("Describe the patient's main concern.")}
                required
              />
              {fieldErrors.chiefComplaint && <p id="chief-complaint-error" className="case-field-error">{t(fieldErrors.chiefComplaint)}</p>}
            </div>
            <div className="case-textarea-field">
              <label htmlFor="medicalHistory">{t("Relevant medical history")} <span className="case-optional-label">({t("Optional")})</span></label>
              <textarea
                id="medicalHistory"
                name="medicalHistory"
                rows="3"
                value={draft.medicalHistory}
                onChange={updateDraft}
                placeholder={t("Add relevant medical history, or note that there is none.")}
              />
            </div>
            <div className={`case-textarea-field${fieldErrors.description ? " has-error" : ""}`}>
              <label htmlFor="description">{t("Medical case description")} <span aria-hidden="true">*</span></label>
              <textarea
                id="description"
                name="description"
                rows="6"
                value={draft.description}
                onChange={updateDraft}
                aria-invalid={fieldErrors.description ? "true" : undefined}
                aria-describedby={fieldErrors.description ? "description-error" : undefined}
                placeholder={t("Include the clinical history and details relevant to this case.")}
                required
              />
              {fieldErrors.description && <p id="description-error" className="case-field-error">{t(fieldErrors.description)}</p>}
            </div>
          </section>

          <section className="case-step-panel" hidden={activeStep !== 2} aria-labelledby="case-attachments-heading">
            <div className="case-section-heading">
              <span className="case-section-icon"><Icon name="image" /></span>
              <div>
                <h3 id="case-attachments-heading">{t("Dental images and X-rays")}</h3>
                <p>{t("Attachments stay in this draft while you move between steps. Review them before submitting.")}</p>
              </div>
            </div>
            <div className="dental-upload-grid">
              {FILE_CATEGORIES.map((category) => (
                <FileUploadSection
                  key={`${localDraft.draftId}-${category.id}`}
                  category={`case-${category.id}`}
                  title={t(category.title)}
                  description={t(category.description)}
                  accept={FILE_ACCEPT}
                  formatsLabel={ACCEPTED_FORMATS_LABEL}
                  maxFileSizeBytes={maxFileSizeBytes}
                  showUploadAction={false}
                  onFilesChange={(files) => setAttachments((current) => ({ ...current, [category.id]: files }))}
                  onPreview={setPreviewFile}
                />
              ))}
            </div>
            <div className="dental-config-note" role="note">
              {t("Required attachment categories have not been confirmed. Each category is kept separate; consultation requests stay unavailable until the required set is configured.")}
            </div>
          </section>

          <section className="case-step-panel" hidden={activeStep !== 3} aria-labelledby="case-review-heading">
            <div className="case-section-heading">
              <span className="case-section-icon"><Icon name="check" /></span>
              <div>
                <h3 id="case-review-heading">{t("Review case")}</h3>
                <p>{t("Check the details and attachments. Use Edit to return to any section.")}</p>
              </div>
            </div>
            <section className="case-review-card">
              <div className="case-review-heading">
                <h3>{t("Patient information")}</h3>
                <button type="button" className="case-text-button" onClick={() => goToStep(0)}>{t("Edit")}</button>
              </div>
              <p>{draft.patientName.trim() || t("Not provided")}</p>
            </section>
            <section className="case-review-card">
              <div className="case-review-heading">
                <h3>{t("Case details")}</h3>
                <button type="button" className="case-text-button" onClick={() => goToStep(1)}>{t("Edit")}</button>
              </div>
              <h4>{draft.caseTitle.trim() || t("Not provided")}</h4>
              <p><strong>{t("Patient chief complaint")}:</strong> {draft.chiefComplaint.trim() || t("Not provided")}</p>
              <p><strong>{t("Relevant medical history")}:</strong> {draft.medicalHistory.trim() || t("Not provided")}</p>
              <p className="case-review-description">{draft.description.trim() || t("Not provided")}</p>
            </section>
            <div className="case-review-attachments">
              {FILE_CATEGORIES.map((category) => (
                <ReviewAttachments
                  key={category.id}
                  title={`${t(category.title)} (${attachments[category.id]?.length ?? 0})`}
                  files={attachments[category.id] ?? []}
                  onPreview={setPreviewFile}
                />
              ))}
            </div>
          </section>

          <footer className="case-form-navigation">
            <button
              type="button"
              className="case-button case-button--secondary"
              onClick={() => goToStep(activeStep - 1)}
              disabled={activeStep === 0 || submitting || submitted}
            >
              <Icon name="back" size={18} className="oh-directional-icon" /> {t("Back")}
            </button>
            {activeStep < STEPS.length - 1 ? (
              <button type="button" className="case-button case-button--primary" onClick={continueToNextStep} disabled={submitting || submitted}>
                {t("Continue")} <Icon name="arrow" size={18} className="oh-directional-icon" />
              </button>
            ) : (
              <div className="case-review-actions">
                <button type="button" className="case-button case-button--secondary" onClick={saveDraftNow}>
                  {t("Save draft")}
                </button>
                {submitCase ? (
                  <button type="submit" className="case-button case-button--primary" disabled={submitting || submitted} aria-busy={submitting}>
                    {t(submitting ? "Submitting…" : submitted ? "Submitted" : "Submit case")}
                    {!submitting && !submitted && <Icon name="send" size={18} />}
                  </button>
                ) : (
                  <button type="button" className="case-button case-button--primary" disabled aria-describedby="case-api-note">
                    {t("Request consultation")}
                  </button>
                )}
              </div>
            )}
          </footer>
        </form>

        {!submitCase && (
          <p id="case-api-note" className="case-api-note">
            {t("Consultation request is unavailable until case, mandatory-file, package, and payment contracts are provided. No request or payment is created from this page.")}
          </p>
        )}
      </div>
      <ImagePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </DashboardView>
  );
}
