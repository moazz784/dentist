export function validateMedicalCase({ patientName = "", caseTitle = "", chiefComplaint = "", description = "" } = {}) {
  return {
    patientName: String(patientName).trim() ? "" : "Enter the patient's name.",
    caseTitle: String(caseTitle).trim() ? "" : "Enter a case title.",
    chiefComplaint: String(chiefComplaint).trim() ? "" : "Enter the patient's chief complaint.",
    description: String(description).trim() ? "" : "Describe the medical case.",
  };
}

export const hasMedicalCaseErrors = (errors) => Object.values(errors).some(Boolean);
