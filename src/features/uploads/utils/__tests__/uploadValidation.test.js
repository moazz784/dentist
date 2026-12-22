import { describe, expect, it } from "vitest";
import { getConfiguredMaxFileSizeBytes, validateFiles } from "../uploadValidation";

const makeFile = (name, { size = 100, type = "", lastModified = 1 } = {}) => ({
  name,
  size,
  type,
  lastModified,
});

describe("dental upload validation", () => {
  it("accepts multiple supported image files and rejects an empty selection", () => {
    const result = validateFiles([
      makeFile("mouth.jpg", { type: "image/jpeg" }),
      makeFile("xray.png", { type: "image/png" }),
    ]);

    expect(result.acceptedFiles).toHaveLength(2);
    expect(result.errors).toEqual([]);
    expect(validateFiles([]).errors[0]).toMatch(/Select at least one/);
  });

  it("rejects unsupported extensions and mismatched MIME types", () => {
    const result = validateFiles([
      makeFile("scan.pdf", { type: "application/pdf" }),
      makeFile("scan.png", { type: "image/jpeg" }),
      makeFile("jpeg", { type: "image/jpeg" }),
    ]);

    expect(result.acceptedFiles).toHaveLength(0);
    expect(result.errors).toHaveLength(3);
  });

  it("rejects oversized, empty, and duplicate files", () => {
    const duplicate = makeFile("xray.jpg", { type: "image/jpeg" });
    const result = validateFiles([
      makeFile("large.png", { size: 12, type: "image/png" }),
      makeFile("empty.webp", { size: 0, type: "image/webp" }),
      duplicate,
    ], [duplicate], 10);

    expect(result.acceptedFiles).toHaveLength(0);
    expect(result.errors).toHaveLength(3);
    expect(getConfiguredMaxFileSizeBytes("5")).toBe(5 * 1024 * 1024);
    expect(getConfiguredMaxFileSizeBytes("not-a-number")).toBeNull();
  });
});
