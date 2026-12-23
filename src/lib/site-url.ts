/**
 * The site's own address, for links in emails. It never comes from the request,
 * because a faked Host header could then put someone else's link in our email.
 */
export function getSiteUrl(): string {
  const { VERCEL_ENV, VERCEL_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  const host =
    VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}
