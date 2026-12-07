// Visitor auth for the existing public Wix form. No owner token or API key is stored here.
export const WIX_API_BASE = "https://www.wixapis.com";
const CONFIG_URL = "https://info911052.wixforms.com/api/client-config/7535621604185736512";
let auth: Promise<string> | null = null;
async function accessToken(): Promise<string> {
  auth ??= fetch(CONFIG_URL, { credentials: "omit" }).then(async response => {
    if (!response.ok) throw new Error("The enquiry form could not connect. Please try again.");
    const config = await response.json();
    if (!config.authorization || typeof config.authorization !== "string") throw new Error("The enquiry form is unavailable.");
    return config.authorization;
  }).catch(error => { auth = null; throw error; });
  return auth;
}
export class WixApiError extends Error {
  /** The response's `details` as Wix sent it (applicationError, validationError) — for callers that map codes. */
  public details?: Record<string, any>;
  constructor(message: string, public status: number, public code?: string, details?: Record<string, any>) {
    super(message);
    this.details = details;
  }
}

/**
 * Every Wix call goes through here. `path` is relative to WIX_API_BASE; `query` becomes the query
 * string (an array repeats the key: fields=A&fields=B). Throws WixApiError on a non-2xx, including
 * 404 — callers that treat 404 as "not found" catch it. The header carries the RAW access token,
 * no "Bearer " prefix.
 */
export async function wixRequest<T = any>(
  path: string,
  { method = "POST", body, query }: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; query?: Record<string, string | readonly string[]> } = {},
): Promise<T> {
  const url = new URL(path, WIX_API_BASE);
  for (const [k, v] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(v) ? v : [v as string]) url.searchParams.append(k, String(item));
  }
  const res = await fetch(url, {
    method,
    headers: { Authorization: await accessToken(), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    let message = "", code: string | undefined, details: Record<string, any> | undefined;
    try {
      const j = await res.json();
      message = j?.message ?? "";
      code = j?.details?.applicationError?.code;
      details = j?.details;
    } catch {
      /* no JSON body */
    }
    throw new WixApiError(message || `${method} ${url.pathname} failed (${res.status}).`, res.status, code, details);
  }
  return (res.status === 204 ? null : await res.json()) as T;
}
