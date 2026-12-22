import { useState } from "react";
import DashboardView from "../../auth/components/DashboardLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  ACCEPTED_FORMATS_LABEL,
  getConfiguredMaxFileSizeBytes,
} from "../utils/uploadValidation";
import FileUploadSection from "../components/FileUploadSection";
import ImagePreviewModal from "../components/ImagePreviewModal";
import "../styles/dental-upload.css";
import { useLanguage } from "../../../i18n/LanguageContext";

const ACCEPTED_FILES = ".jpg,.jpeg,.png,.webp";

export default function DentalUploadPage({ uploadFiles }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [previewFile, setPreviewFile] = useState(null);
  const maxFileSizeBytes = getConfiguredMaxFileSizeBytes();

  return (
    <DashboardView
      role={user?.role ?? "user"}
      tagline="Add dental photos and X-rays to the patient's case."
      className="oh-dash--dental"
    >
      <div className="dental-upload-page">
        <header className="dental-page-heading">
          <span className="dental-eyebrow">{t("PATIENT CASE FILES")}</span>
          <h2>{t("Dental Images & X-rays")}</h2>
          <p>{t("Upload clear clinical images and radiographs for review.")}</p>
        </header>

        {!maxFileSizeBytes && (
          <div className="dental-config-note" role="note">
            {t("The backend has not published a maximum file size. The frontend will enforce it when")}
            <code> VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB </code> {t("is configured.")}
          </div>
        )}

        <div className="dental-upload-grid">
          <FileUploadSection
            category="dental-images"
            title={t("Dental Images")}
            description={t("Add intraoral or extraoral photographs in a supported image format.")}
            accept={ACCEPTED_FILES}
            formatsLabel={ACCEPTED_FORMATS_LABEL}
            maxFileSizeBytes={maxFileSizeBytes}
            uploadFiles={uploadFiles}
            onPreview={setPreviewFile}
          />
          <FileUploadSection
            category="dental-x-rays"
            title={t("Dental X-rays")}
            description={t("Add dental radiographs saved as a supported image format.")}
            accept={ACCEPTED_FILES}
            formatsLabel={ACCEPTED_FORMATS_LABEL}
            maxFileSizeBytes={maxFileSizeBytes}
            uploadFiles={uploadFiles}
            onPreview={setPreviewFile}
          />
        </div>

        {!uploadFiles && (
          <p className="dental-api-note">
            {t("File selection and preview are ready. Server upload will be enabled once the backend provides its endpoint and multipart field contract.")}
          </p>
        )}
      </div>
      <ImagePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </DashboardView>
  );
}
