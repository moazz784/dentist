import http from "../../auth/api/httpClient";

// Accepts the backend-specific Axios request config without assuming its endpoint or payload shape.
export async function submitMedicalCase(requestConfig) {
  if (
    !requestConfig ||
    typeof requestConfig !== "object" ||
    !requestConfig.url ||
    !requestConfig.method ||
    !Object.prototype.hasOwnProperty.call(requestConfig, "data")
  ) {
    throw new Error("The medical case API contract has not been configured.");
  }

  const response = await http.request(requestConfig);
  return response.data;
}
