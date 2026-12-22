import { describe, expect, it } from "vitest";
import { hasMedicalCaseErrors, validateMedicalCase } from "../medicalCaseValidation";

describe("medical case validation", () => {
  it("requires a patient name, case title, and case description", () => {
    const errors = validateMedicalCase({ patientName: " ", caseTitle: "", description: "\n" });

    expect(errors).toEqual({
      patientName: "Enter the patient's name.",
      caseTitle: "Enter a case title.",
      description: "Describe the medical case.",
    });
    expect(hasMedicalCaseErrors(errors)).toBe(true);
  });

  it("accepts a complete draft after trimming whitespace", () => {
    const errors = validateMedicalCase({
      patientName: " Patient Example ",
      caseTitle: " Initial review ",
      description: " Clinical details ",
    });

    expect(hasMedicalCaseErrors(errors)).toBe(false);
  });
});
