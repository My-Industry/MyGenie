import Constants from "expo-constants";

/**
 * EXPO_PUBLIC_API_URL wins. Otherwise, in development, assume the Next.js server runs on the
 * same computer as the Expo dev server, which the phone already knows how to reach.
 */
function resolveApiUrl() {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:4000` : "http://localhost:4000";
}

export const API_URL = resolveApiUrl();

let token: string | null = null;
let onExpired: () => void = () => {};

export const setToken = (value: string | null) => {
  token = value;
};
export const setOnExpired = (handler: () => void) => {
  onExpired = handler;
};
export const authHeaders = (): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});

export class ApiError extends Error {
  constructor(message: string, public status = 0, public fields: Record<string, string> = {}) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const sent = token;
  const res = await fetch(`${API_URL}${path}`, {
    method,
    // The token is the only credential: no cookie jar.
    credentials: "omit",
    headers: {
      "X-Client": "mobile",
      ...authHeaders(),
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
    },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new ApiError(`Cannot reach MyGenie at ${API_URL}. Check your connection and try again.`);
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && sent && sent === token) onExpired();
    throw new ApiError(data.error ?? "Something went wrong", res.status, data.fields);
  }
  return data as T;
}
