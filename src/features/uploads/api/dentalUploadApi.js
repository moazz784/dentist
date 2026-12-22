import http from "../../auth/api/httpClient";

export async function uploadDentalFiles({ endpoint, formData, onProgress }) {
  if (!endpoint) {
    throw new Error("The dental upload endpoint has not been configured.");
  }
  if (typeof FormData === "undefined" || !(formData instanceof FormData)) {
    throw new TypeError("Dental uploads require a FormData payload built for the backend contract.");
  }

  const response = await http.post(endpoint, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: ({ loaded, total }) => {
      if (typeof onProgress === "function") {
        onProgress(Number.isFinite(total) && total > 0 ? Math.round((loaded / total) * 100) : null);
      }
    },
  });

  return response.data;
}
