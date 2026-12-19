/** Reject browser form/fetch requests initiated by a different site. */
export function isSameOriginRequest(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const source = origin ?? referer;
  if (!source) return true; // Non-browser clients may not send either header.
  try {
    return new URL(source).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
