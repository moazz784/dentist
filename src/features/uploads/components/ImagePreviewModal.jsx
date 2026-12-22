import { useEffect } from "react";
import Icon from "../../auth/components/Icon";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function ImagePreviewModal({ file, onClose }) {
  const { t } = useLanguage();
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!file) return null;
  const fileName = file.file?.name ?? file.name;

  return (
    <div
      className="dental-preview-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="dental-preview-modal" role="dialog" aria-modal="true" aria-labelledby="dental-preview-title">
        <header className="dental-preview-header">
          <div>
            <h2 id="dental-preview-title">{t("Image preview")}</h2>
            <p>{fileName}</p>
          </div>
          <button type="button" className="dental-icon-button" onClick={onClose} aria-label={t("Close preview")}>
            <Icon name="close" />
          </button>
        </header>
        <img src={file.previewUrl} alt={`${t("Preview of")} ${fileName}`} />
      </section>
    </div>
  );
}
