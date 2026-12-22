import { useEffect, useRef, useState } from "react";
import Alert from "../../auth/components/Alert";
import Icon from "../../auth/components/Icon";
import { parseApiError } from "../../auth/utils/errors";
import { formatFileSize, validateFiles } from "../utils/uploadValidation";
import { useLanguage } from "../../../i18n/LanguageContext";

const createPreviewUrl = (file) =>
  typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : "";

export default function FileUploadSection({
  category,
  title,
  description,
  accept,
  formatsLabel,
  maxFileSizeBytes,
  uploadFiles,
  onPreview,
  onFilesChange,
  showUploadAction = true,
}) {
  const { t } = useLanguage();
  const inputRef = useRef(null);
  const objectUrls = useRef(new Set());
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const [status, setStatus] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function addFiles(fileList) {
    const selection = Array.from(fileList ?? []);
    if (!selection.length) return;

    const result = validateFiles(selection, files.map((item) => item.file), maxFileSizeBytes);
    const additions = result.acceptedFiles.map((file) => {
      const previewUrl = createPreviewUrl(file);
      if (previewUrl) objectUrls.current.add(previewUrl);
      return {
        id: `${file.name}:${file.size}:${file.lastModified ?? 0}`,
        file,
        previewUrl,
      };
    });

    const nextFiles = [...files, ...additions];
    setFiles((current) => [...current, ...additions]);
    onFilesChange?.(nextFiles);
    setErrors(result.errors);
    setStatus(null);
  }

  function removeFile(id) {
    const item = files.find((entry) => entry.id === id);
    if (item?.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
      objectUrls.current.delete(item.previewUrl);
    }
    const nextFiles = files.filter((entry) => entry.id !== id);
    setFiles(nextFiles);
    onFilesChange?.(nextFiles);
    setErrors([]);
    setStatus(null);
  }

  async function handleUpload() {
    setStatus(null);
    setErrors([]);
    if (!files.length) {
      setErrors([t("Select at least one file before continuing.")]);
      return;
    }
    if (!uploadFiles) {
      setStatus({
        kind: "info",
        message: "Backend upload is not configured yet. Files remain on this device and were not sent.",
      });
      return;
    }

    setBusy(true);
    setProgress(null);
    try {
      await uploadFiles({
        category,
        files: files.map((item) => item.file),
        onProgress: setProgress,
      });
      setStatus({ kind: "success", message: "Upload confirmed by the server." });
    } catch (error) {
      setErrors([parseApiError(error).message]);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <section className="dental-upload-card" aria-labelledby={`${category}-heading`}>
      <header className="dental-upload-card-header">
        <span className="dental-section-icon" aria-hidden="true"><Icon name="image" size={23} /></span>
        <div>
          <h3 id={`${category}-heading`}>{title}</h3>
          <p>{description}</p>
        </div>
      </header>

      <div
        className={`dental-dropzone${dragging ? " is-dragging" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <span className="dental-dropzone-icon" aria-hidden="true"><Icon name="upload" size={25} /></span>
        <strong>{t("Drag and drop files here")}</strong>
        <span>{t("or choose files from your device")}</span>
        <input
          ref={inputRef}
          className="dental-visually-hidden"
          type="file"
          accept={accept}
          multiple
          aria-label={`${t("Choose")} ${title} ${t("files")}`}
          disabled={busy}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <button type="button" className="dental-button dental-button--secondary" disabled={busy} onClick={() => inputRef.current?.click()}>
          {t("Select files")}
        </button>
      </div>

      <div className="dental-file-guidance">
        <span>{t("Supported formats:")} {formatsLabel}</span>
        <span>{t("Maximum size:")} {maxFileSizeBytes ? formatFileSize(maxFileSizeBytes) : t("Not provided by backend")}</span>
      </div>

      {errors.length > 0 && (
        <div className="dental-validation" role="alert">
          {errors.map((error, index) => <p key={`${index}-${error}`}>{t(error)}</p>)}
        </div>
      )}
      {status && <Alert kind={status.kind}>{status.message}</Alert>}
      {busy && (
        <div className="dental-progress" role="status" aria-live="polite">
          <span>{progress === null ? t("Uploading…") : t("Uploading… {percent}%").replace("{percent}", String(progress))}</span>
          <progress max="100" value={progress ?? undefined} aria-label={t("Upload progress")} />
        </div>
      )}

      <div className="dental-selected-files">
        <div className="dental-selected-heading">
          <h4>{t("Selected files")} <span>{files.length}</span></h4>
          {showUploadAction && (
            <button type="button" className="dental-button dental-button--primary" disabled={busy} onClick={handleUpload}>
              {busy ? t("Uploading…") : t("Upload files")}
            </button>
          )}
        </div>
        {files.length > 0 && (
          <ul className="dental-file-list">
            {files.map((item) => (
              <li className="dental-file-item" key={item.id}>
                <button
                  type="button"
                  className="dental-file-preview"
                  onClick={() => onPreview(item)}
                  disabled={!item.previewUrl || busy}
                  aria-label={`${t("Preview")} ${item.file.name}`}
                >
                  {item.previewUrl ? <img src={item.previewUrl} alt="" /> : <Icon name="image" />}
                </button>
                <div className="dental-file-meta">
                  <strong title={item.file.name}>{item.file.name}</strong>
                  <span>{formatFileSize(item.file.size)}</span>
                </div>
                <button
                  type="button"
                  className="dental-icon-button dental-remove-button"
                  onClick={() => removeFile(item.id)}
                  disabled={busy}
                  aria-label={`${t("Remove")} ${item.file.name}`}
                >
                  <Icon name="trash" size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
