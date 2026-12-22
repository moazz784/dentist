# Medical case submission: missing backend contract

The inspected frontend has no case-management page, case API service, medical-case data model, cases list/detail route, or documented attachment workflow. The Day 4 upload feature also has no backend upload endpoint or multipart contract.

The New Medical Case page therefore collects a local draft with patient name, case title, and case description, and reuses the Day 4 image/X-ray selectors for review. These are frontend fields only; they are not represented as an assumed backend schema.

## Backend details required before enabling submission

Provide the existing contract for:

- The authenticated case-creation endpoint, HTTP method, and request field names.
- Whether a case is created before attachments are uploaded or case data and attachments are submitted together.
- The attachment upload endpoint and multipart field names, category handling, and patient/case identifier.
- Which patient and case fields are required and whether attachments are mandatory.
- Supported attachment formats and per-file / per-request size limits.
- Success and validation-error response formats.
- The identifier or route for the created case, or the supported cases-list route for post-submit navigation.

No endpoint, HTTP request body, backend response, or required-attachment rule is invented here. Until this contract exists, the page displays the review workflow but does not send data or show a success state.

## Frontend integration points

- `submitMedicalCase(requestConfig)` in `src/features/cases/api/medicalCaseApi.js` forwards a backend-provided Axios request config through the existing authenticated HTTP client and returns opaque response data.
- `NewMedicalCasePage` accepts a `submitCase` callback. The callback receives the frontend draft and selected `File` objects; the application integration must map them to the backend contract before calling the adapter.
- The Day 4 `uploadDentalFiles` adapter remains available if the backend specifies a separate upload step.
- The existing `ProtectedRoute` restricts `/new-case` to authenticated doctors and consultants.

The upload limit is configured through the Day 4 `VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB` setting once the backend provides its value.
