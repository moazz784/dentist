# Medical case submission: backend contract required

The frontend now provides a four-step medical-case workflow, browser-local text drafts, a local draft list, and a review screen. The form collects patient name, case title, chief complaint, relevant medical history, and case description. It reuses the Day 4 upload component in separate categories for facial photographs, intraoral photographs, panoramic X-rays, cephalometric X-rays, and additional records.

The draft ID is generated locally and is not a server Case ID. Draft text is stored in this browser; selected `File` objects remain in memory and must be selected again after refresh. No case or attachment request is sent, and the frontend does not show success without server confirmation. These fields and categories are frontend-only until the backend confirms its schema and requirements.

## Backend details required before enabling submission

Provide the existing contract for:

- The authenticated case-creation endpoint, HTTP method, and request field names.
- Whether a case is created before attachments are uploaded or case data and attachments are submitted together.
- The attachment upload endpoint and multipart field names, category handling, and patient/case identifier.
- Which patient and case fields are required, whether medical history is optional, and whether attachments are mandatory.
- The required attachment categories and whether each category allows one or multiple files. Panoramic and cephalometric X-rays are kept separate in the UI.
- Supported attachment formats and per-file / per-request size limits.
- Success and validation-error response formats.
- The identifier or route for the created case, or the supported cases-list route for post-submit navigation.
- The authenticated roles allowed to create cases and whether the same case workflow applies to consultants.
- Consultation request, package/pricing, payment-provider and transaction-recovery contracts.
- Consultation chat, request-more-information, treatment-plan draft/submission, and per-case follow-up balance/expiry contracts.
- The server-side authorization rules for role switching and any Founder/Admin roles. The frontend currently recognizes only `user`, `doctor`, and `consultant`.

No endpoint, HTTP request body, backend response, payment, required-attachment rule, or privileged role is invented here. Until these contracts exist, the page displays the review workflow but does not send data or show a success state; consultation and payment controls remain unavailable.

## Frontend integration points

- `submitMedicalCase(requestConfig)` in `src/features/cases/api/medicalCaseApi.js` forwards a backend-provided Axios request config through the existing authenticated HTTP client and returns opaque response data.
- `NewMedicalCasePage` accepts an optional `submitCase` callback. It receives the frontend draft and selected `File` objects grouped into category fields; the application integration must map them to the confirmed backend contract before calling the adapter.
- The Day 4 `uploadDentalFiles` adapter remains available if the backend specifies a separate upload step.
- The existing `ProtectedRoute` restricts `/new-case` to authenticated doctors and consultants.

The upload limit is configured through the Day 4 `VITE_DENTAL_UPLOAD_MAX_FILE_SIZE_MB` setting once the backend provides its value. Do not configure this to an assumed limit.
