const FORMAT_RULES = {
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
};

export const ACCEPTED_EXTENSIONS = Object.keys(FORMAT_RULES);
export const ACCEPTED_FORMATS_LABEL = "JPG, PNG, WEBP";

export function getConfiguredMaxFileSizeBytes(value = import.meta.env.VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB) {
  const sizeInMb = Number(value);
  return Number.isFinite(sizeInMb) && sizeInMb > 0 ? sizeInMb * 1024 * 1024 : null;
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const fileKey = (file) =>
  `${String(file.name).toLowerCase()}:${file.size}:${file.lastModified ?? 0}`;

export function validateFiles(files, existingFiles = [], maxSizeBytes = null) {
  const selected = Array.from(files ?? []);
  const acceptedFiles = [];
  const errors = [];
  const seen = new Set(existingFiles.map(fileKey));

  if (!selected.length) {
    return { acceptedFiles, errors: ["Select at least one file before continuing."] };
  }

  for (const file of selected) {
    const fileName = String(file.name ?? "");
    const extensionIndex = fileName.lastIndexOf(".");
    const extension = extensionIndex > 0 ? fileName.slice(extensionIndex + 1).toLowerCase() : "";
    const allowedMimeTypes = FORMAT_RULES[extension];
    if (!allowedMimeTypes) {
      errors.push(`${fileName}: unsupported format. Use ${ACCEPTED_FORMATS_LABEL}.`);
      continue;
    }

    const mimeType = String(file.type ?? "").toLowerCase();
    if (mimeType && !allowedMimeTypes.includes(mimeType)) {
      errors.push(`${fileName}: the file extension does not match its content type.`);
      continue;
    }

    if (file.size <= 0) {
      errors.push(`${fileName}: the file is empty.`);
      continue;
    }

    if (Number.isFinite(maxSizeBytes) && maxSizeBytes > 0 && file.size > maxSizeBytes) {
      errors.push(`${fileName}: exceeds the ${formatFileSize(maxSizeBytes)} file-size limit.`);
      continue;
    }

    const key = fileKey(file);
    if (seen.has(key)) {
      errors.push(`${fileName}: this file has already been selected.`);
      continue;
    }

    seen.add(key);
    acceptedFiles.push(file);
  }

  return { acceptedFiles, errors };
}
