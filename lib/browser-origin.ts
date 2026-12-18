// Cookie-backed mutations must originate from this site, not a sibling domain.
export function isSameOriginMutation(req: Request): boolean {
  const origin=req.headers.get('origin');
  if (!origin || origin==='null') return false;
  const fetchSite=req.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite!=='same-origin') return false;
  try { return new URL(origin).origin === new URL(req.url).origin; } catch { return false; }
}
