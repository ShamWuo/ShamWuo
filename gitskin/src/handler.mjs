import { fetchUserProfile, fetchRepo, fetchContributions } from "./github.mjs";
import {
  renderHero,
  renderLink,
  renderHead,
  renderCard,
  renderActivity,
} from "./renderers.mjs";

export async function handleSectionRequest(type, params) {
  const username = params.get("username") || "ShamWuo";
  const mode = params.get("mode") === "light" ? "light" : "dark";

  if (type === "skin-hero" || type === "hero") {
    const [profile, contrib] = await Promise.all([
      fetchUserProfile(username),
      fetchContributions(username),
    ]);
    return renderHero(profile, contrib, {
      mode,
      name: params.get("name") || undefined,
      tagline: params.get("tagline") || undefined,
      location: params.get("location") || undefined,
      coords: params.get("coords") || undefined,
    });
  }

  if (type === "skin-link" || type === "link") {
    return renderLink({
      mode,
      username,
      k: params.get("k") || "github",
      r: params.get("r") || "",
      label: params.get("label") || "",
      primary: params.get("primary") || "",
    });
  }

  if (type === "skin-head" || type === "head") {
    return renderHead({
      mode,
      n: params.get("n") || "1",
      c: params.get("c") || "",
      title: params.get("title") || "",
    });
  }

  if (type === "skin-card" || type === "card") {
    const repoName = params.get("r") || "blueprint-mcp";
    const repo = await fetchRepo(username, repoName);
    return renderCard(repo, {
      mode,
      username,
      i: params.get("i") || "0",
      r: repoName,
      title: params.get("title") || "",
      lang: params.get("lang") || "",
      desc: params.get("desc") || "",
    });
  }

  if (type === "skin-activity" || type === "activity") {
    const [contrib, profile] = await Promise.all([
      fetchContributions(username),
      fetchUserProfile(username),
    ]);
    return renderActivity(contrib, profile, { mode, username });
  }

  return null;
}

export const SVG_HEADERS = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  "Cache-Control": "public, max-age=900, s-maxage=900, stale-while-revalidate=3600",
  "X-Content-Type-Options": "nosniff",
};
