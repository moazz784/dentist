import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../auth/api/httpClient", () => ({ default: { post: vi.fn() } }));

import http from "../../../auth/api/httpClient";
import { uploadDentalFiles } from "../dentalUploadApi";

describe("dental upload API adapter", () => {
  beforeEach(() => vi.clearAllMocks());

  it("posts the caller-provided contract as multipart data and reports progress", async () => {
    const formData = new FormData();
    const onProgress = vi.fn();
    http.post.mockImplementation(async (_endpoint, _body, config) => {
      config.onUploadProgress({ loaded: 25, total: 100 });
      return { data: { accepted: true } };
    });

    const result = await uploadDentalFiles({ endpoint: "/configured-upload", formData, onProgress });

    expect(http.post).toHaveBeenCalledWith(
      "/configured-upload",
      formData,
      expect.objectContaining({ headers: { "Content-Type": "multipart/form-data" } })
    );
    expect(onProgress).toHaveBeenCalledWith(25);
    expect(result).toEqual({ accepted: true });
  });

  it("surfaces API failures and missing configuration", async () => {
    const apiError = new Error("upload failed");
    http.post.mockRejectedValue(apiError);

    await expect(uploadDentalFiles({ endpoint: "/configured-upload", formData: new FormData() })).rejects.toBe(apiError);
    await expect(uploadDentalFiles({ formData: new FormData() })).rejects.toThrow(/endpoint has not been configured/);
  });
});
