import { getSiteUrl } from "./site-config";

// Regenerate the sitemap at most once per hour.
export const revalidate = 3600;

// Returns the timestamp of the most recently published article, or null if
// the backend is not configured or unreachable (the build must not fail).
async function getLatestPublishedDate() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) return null;

  try {
    const res = await fetch(`${backendUrl.replace(/\/+$/, "")}/?status=published`, {
      next: { revalidate },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;

    const articles = await res.json();
    if (!Array.isArray(articles) || articles.length === 0) return null;

    const latest = articles.reduce((max, article) => {
      const time = new Date(article?.timestamp).getTime();
      return Number.isFinite(time) && time > max ? time : max;
    }, 0);

    return latest > 0 ? new Date(latest) : null;
  } catch {
    return null;
  }
}

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  const latestArticle = await getLatestPublishedDate();
  const now = new Date();

  return [
    {
      url: `${siteUrl}/`,
      lastModified: latestArticle || now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${siteUrl}/login`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
