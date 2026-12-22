# Dental image upload: missing backend contract

The current frontend has no dental-image or X-ray upload endpoint, request contract, or server file-size requirements. No endpoint or multipart field names are assumed by this feature.

## What the backend team must provide

Before enabling a production upload callback, provide the existing API contract for:

- The authenticated upload endpoint and HTTP method.
- Multipart field names and whether category is represented by separate fields, a category field, or another documented mechanism.
- Allowed file formats (including whether DICOM is supported) and maximum file size per file/request.
- Success and error response semantics.
- Whether upload progress is meaningful for the endpoint.
- Any case/patient identifier required by the existing case-management flow.

The endpoint and field names above are intentionally **not filled with invented values**. The project currently contains no case-management or upload API to inspect.

## Frontend integration points

- `uploadDentalFiles({ endpoint, formData, onProgress })` in `src/features/uploads/api/dentalUploadApi.js` uses the existing Axios client, so the existing base URL, bearer token, unauthorized handling, and upload progress behavior are reused.
- The caller must create `FormData` using the backend-provided fields and pass it to the adapter. The adapter returns the backend response data without assuming its shape.
- `DentalUploadPage` accepts an `uploadFiles({ category, files, onProgress })` callback. Until the actual endpoint and multipart contract are supplied, the page displays the local previews but explicitly does not send files or claim upload success.
- Set `VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB` to the backend-provided per-file limit. Until then, the interface displays that the limit is unavailable and cannot validate the backend's maximum.

The current client-side preview formats are JPG, PNG, and WebP. Confirm these with the backend before enabling the upload callback.
