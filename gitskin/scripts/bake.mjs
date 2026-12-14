import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleSectionRequest } from "../src/handler.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "rendered");
fs.mkdirSync(outDir, { recursive: true });

const username = process.env.GITSKIN_USERNAME || "ShamWuo";
const tagline =
  process.env.GITSKIN_TAGLINE ||
  "Builder of Blueprint Nexus, AI systems & developer tools · Boulder, CO";

const projects = [
  {
    repo: "blueprint-mcp",
    title: "Blueprint Nexus",
    lang: "TypeScript",
    desc: "Executable architectural contracts, sub-2ms blast-radius checks & epistemic ADR memory for parallel coding agents (.bkn + MCP).",
    url: "https://github.com/ShamWuo/blueprint-mcp",
  },
  {
    repo: "terravex",
    title: "Terravex",
    lang: "TypeScript",
    desc: "3D NASA GIBS satellite observatory, neural Earth Trend Graph (0.979 AUROC) & 7-node AI solar microgrid forecaster.",
    url: "https://github.com/ShamWuo/terravex",
  },
  {
    repo: "vmssh",
    title: "vmssh",
    lang: "Python",
    desc: "Zero-dependency cross-platform SSH framework for local VMware VMs — auto-discovery, config sync, picker & parallel exec.",
    url: "https://github.com/ShamWuo/vmssh",
  },
  {
    repo: "frontline-empires",
    title: "Frontline Empires",
    lang: "Web / RTS",
    desc: "Real-time strategy browser game with live tactical gameplay, deployed on Google Cloud Run.",
    url: "https://github.com/ShamWuo/frontline-empires",
  },
];

const jobs = [
  { key: "hero", type: "skin-hero", params: { username, tagline } },
  { key: "link-github", type: "skin-link", params: { username, k: "github" } },
  {
    key: "link-flagship",
    type: "skin-link",
    params: { username, k: "flagship", label: "Blueprint Nexus" },
  },
  {
    key: "link-web",
    type: "skin-link",
    params: { username, k: "web", label: "samuelwu.me" },
  },
  { key: "link-repos", type: "skin-link", params: { username, k: "repos" } },
  { key: "link-location", type: "skin-link", params: { username, k: "location" } },
  {
    key: "head-repos",
    type: "skin-head",
    params: { n: "1", title: "SELECTED PROJECTS", c: String(projects.length) },
  },
  ...projects.map((p, i) => ({
    key: `card-${i}`,
    type: "skin-card",
    params: {
      username,
      i: String(i),
      r: p.repo,
      title: p.title,
      lang: p.lang,
      desc: p.desc,
    },
  })),
  {
    key: "head-activity",
    type: "skin-head",
    params: { n: "2", title: "CONTRIBUTION HORIZON" },
  },
  { key: "activity", type: "skin-activity", params: { username } },
];

for (const mode of ["dark", "light"]) {
  for (const job of jobs) {
    const sp = new URLSearchParams({ ...job.params, mode });
    const svg = await handleSectionRequest(job.type, sp);
    const file = path.join(outDir, `${job.key}-${mode}.svg`);
    fs.writeFileSync(file, svg, "utf8");
    console.log(`✓ wrote rendered/${job.key}-${mode}.svg (${(svg.length / 1024).toFixed(1)} KB)`);
  }
}

const prefix = process.env.GITSKIN_SVG_PREFIX || "./gitskin/rendered";
const pic = (key, alt, attrs) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${prefix}/${key}-dark.svg"><img src="${prefix}/${key}-light.svg" alt="${alt}" ${attrs}></picture>`;

const profileReadme = `<p>
  <a href="https://github.com/${username}">
    ${pic("hero", `${username} — Boulder Sunset`, 'width="100%"')}
  </a>
</p>

<p>
  <a href="https://github.com/${username}">${pic("link-github", `@${username.toLowerCase()}`, 'height="32"')}</a>
  <a href="https://www.bluesc.org">${pic("link-flagship", "Blueprint Nexus", 'height="32"')}</a>
  <a href="https://samuelwu.me">${pic("link-web", "samuelwu.me", 'height="32"')}</a>
  <a href="https://github.com/${username}?tab=repositories">${pic("link-repos", "Repositories", 'height="32"')}</a>
  <a href="https://maps.google.com/?q=Boulder,CO">${pic("link-location", "Boulder, CO", 'height="32"')}</a>
</p>

<p>
  ${pic("head-repos", "Selected Projects", 'width="100%"')}
</p>

<p>
  <a href="${projects[0].url}">${pic("card-0", projects[0].title, 'width="49%"')}</a>&nbsp;<a href="${projects[1].url}">${pic("card-1", projects[1].title, 'width="49%"')}</a>
</p>

<p>
  <a href="${projects[2].url}">${pic("card-2", projects[2].title, 'width="49%"')}</a>&nbsp;<a href="${projects[3].url}">${pic("card-3", projects[3].title, 'width="49%"')}</a>
</p>

<p>
  ${pic("head-activity", "Contribution Horizon", 'width="100%"')}
</p>

<p>
  <a href="https://github.com/${username}">
    ${pic("activity", `${username}'s contribution horizon`, 'width="100%"')}
  </a>
</p>

<sub>Boulder Sunset GitSkin · Monochrome + Alpenglow · Self-hosted from Boulder, CO</sub>
`;

fs.writeFileSync(path.join(outDir, "PROFILE_README_STATIC.md"), profileReadme, "utf8");
console.log("\nDone! Baked all dark + light SVGs and PROFILE_README_STATIC.md into rendered/");
