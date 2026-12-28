export class ApiError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(url, {
    method,
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new ApiError("Network error. Check your connection and try again.");
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? "Something went wrong", data.fields);
  return data as T;
}

/** Only same-site paths are allowed as post-login destinations (no open redirect). */
export const safeNext = (next: string | undefined) =>
  next && /^\/(?![/\\])[\w\-/]*$/.test(next) ? next : "/home";
