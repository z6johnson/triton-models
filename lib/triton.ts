export const DEFAULT_BASE_URL = "https://tritonai-api.ucsd.edu";

export function getConfig() {
  const apiKey = process.env.TRITON_API_KEY;
  const baseUrl = (process.env.TRITON_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, "");
  return { apiKey, baseUrl };
}

export class TritonError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function tritonFetch(path: string, init: RequestInit = {}) {
  const { apiKey, baseUrl } = getConfig();
  if (!apiKey) {
    throw new TritonError("TRITON_API_KEY env var is not set", 500);
  }
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${apiKey}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${baseUrl}${path}`, { ...init, headers });
}
