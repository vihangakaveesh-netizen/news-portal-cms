// Shared site settings for SEO metadata and the sitemap.
// NEXT_PUBLIC_SITE_URL should be the public origin, e.g. https://news-portal-cms.vercel.app
export const SITE_NAME = "PulseWire";
export const SITE_DESCRIPTION =
  "PulseWire is a news portal and CMS with an editorial review workflow (draft, in review, published), rich-text authoring, and Cloudinary image uploads.";

export function getSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXTAUTH_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const value of candidates) {
    if (!value) continue;
    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return url.origin;
      }
    } catch {
      // Ignore malformed values and try the next candidate.
    }
  }

  // Relative-safe placeholder used only when no site URL is configured.
  return "https://example.com";
}
