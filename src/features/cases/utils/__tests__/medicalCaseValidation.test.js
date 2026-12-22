import { describe, expect, it } from "vitest";
import { hasMedicalCaseErrors, validateMedicalCase } from "../medicalCaseValidation";

describe("medical case validation", () => {
  it("requires a patient name, case title, chief complaint, and case description", () => {
    const errors = validateMedicalCase({ patientName: " ", caseTitle: "", chiefComplaint: " ", description: "\n" });

    expect(errors).toEqual({
      patientName: "Enter the patient's name.",
      caseTitle: "Enter a case title.",
      chiefComplaint: "Enter the patient's chief complaint.",
      description: "Describe the medical case.",
    });
    expect(hasMedicalCaseErrors(errors)).toBe(true);
  });

  it("accepts a complete draft after trimming whitespace", () => {
    const errors = validateMedicalCase({
      patientName: " Patient Example ",
      caseTitle: " Initial review ",
      chiefComplaint: " Tooth discomfort ",
      medicalHistory: "",
      description: " Clinical details ",
    });

    expect(hasMedicalCaseErrors(errors)).toBe(false);
  });
});
