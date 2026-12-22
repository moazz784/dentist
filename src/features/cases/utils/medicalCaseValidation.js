export function validateMedicalCase({ patientName = "", caseTitle = "", description = "" } = {}) {
  return {
    patientName: String(patientName).trim() ? "" : "Enter the patient's name.",
    caseTitle: String(caseTitle).trim() ? "" : "Enter a case title.",
    description: String(description).trim() ? "" : "Describe the medical case.",
  };
}

export const hasMedicalCaseErrors = (errors) => Object.values(errors).some(Boolean);
