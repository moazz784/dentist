import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../auth/api/httpClient", () => ({ default: { request: vi.fn() } }));

import http from "../../../auth/api/httpClient";
import { submitMedicalCase } from "../medicalCaseApi";

describe("medical case API adapter", () => {
  beforeEach(() => vi.clearAllMocks());

  it("passes the caller-provided Axios request through and returns opaque response data", async () => {
    const requestConfig = { method: "post", url: "/backend-contract-provided", data: { opaque: true } };
    const responseData = "opaque backend response";
    http.request.mockResolvedValue({ data: responseData });

    await expect(submitMedicalCase(requestConfig)).resolves.toBe(responseData);
    expect(http.request).toHaveBeenCalledWith(requestConfig);
  });

  it("surfaces API errors and rejects incomplete configuration", async () => {
    const apiError = new Error("request rejected");
    http.request.mockRejectedValue(apiError);

    await expect(submitMedicalCase({ method: "post", url: "/provided", data: {} })).rejects.toBe(apiError);
    await expect(submitMedicalCase({})).rejects.toThrow(/API contract has not been configured/);
  });
});
