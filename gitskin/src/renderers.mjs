import { HERO_SUNSET_URI, ACTIVITY_DUSK_URI, CARD_RIDGE_URI } from "./assets.mjs";
import {
  FONT_SANS,
  FONT_MONO,
  getPalette,
  esc,
  wrapLines,
  formatNumber,
  formatShortDate,
} from "./theme.mjs";

export function renderHero(profile, contrib, opts = {}) {
  const mode = opts.mode === "light" ? "light" : "dark";
  const p = getPalette(mode);

  const name = (opts.name || profile.name || profile.login || "Sam Wu").toUpperCase();
  const handle = `@${(profile.login || "shamwuo").toLowerCase()}`;
  const location = (opts.location || "BOULDER, CO").toUpperCase();
  const coords = opts.coords || "40.0150° N · 105.2705° W · 5,430 FT";
  const tagline =
    opts.tagline ||
    profile.bio ||
    "Software developer building systems & tools from the Front Range.";
  const taglineLines = wrapLines(tagline, 46, 2);

  const reposCount = formatNumber(profile.publicRepos);
  const contribCount = formatNumber(contrib?.total ?? 0);
  const starsCount = formatNumber(profile.totalStars);

  // Light mode frames the fine-art photo inside a crisp 6px alpine-paper gallery mat
  const pad = mode === "light" ? 6 : 0;
  const innerW = 846 - pad * 2;
  const innerH = 300 - pad * 2;
  const rx = mode === "light" ? 8 : 10;

  const avatarMarkup = profile.avatarDataUri
    ? `<clipPath id="hero-av-clip"><circle cx="${pad + 54}" cy="${pad + 106}" r="26"/></clipPath>
       <circle cx="${pad + 54}" cy="${pad + 106}" r="28.5" fill="none" stroke="${p.accent}" stroke-width="1.8"/>
       <image href="${profile.avatarDataUri}" x="${pad + 28}" y="${pad + 80}" width="52" height="52" clip-path="url(#hero-av-clip)" preserveAspectRatio="xMidYMid slice" filter="url(#bw-avatar)"/>`
    : `<circle cx="${pad + 54}" cy="${pad + 106}" r="27" fill="#141418" stroke="${p.accent}" stroke-width="1.8"/>
       <text x="${pad + 54}" y="${pad + 112}" text-anchor="middle" font-family='${FONT_MONO}' font-size="16" font-weight="700" fill="#FAFAFA">${esc(name.slice(0, 2))}</text>`;

  const statCards = [
    { label: "REPOS", value: reposCount, x: pad + 28 },
    { label: "CONTRIBS · 1Y", value: contribCount, x: pad + 150 },
    { label: "STARS", value: starsCount, x: pad + 296 },
  ];

  const statsSvg = statCards
    .map((s) => {
      const w = s.label.length > 8 ? 134 : 110;
      return `
      <g transform="translate(${s.x}, ${pad + 220})">
        <rect width="${w}" height="48" rx="6" fill="rgba(9,9,11,0.78)" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
        <rect x="0" y="10" width="2.5" height="28" rx="1" fill="${p.accent}"/>
        <text x="14" y="21" font-family='${FONT_MONO}' font-size="9" font-weight="600" letter-spacing="1.1" fill="#A1A1AA">${esc(s.label)}</text>
        <text x="14" y="39" font-family='${FONT_MONO}' font-size="16" font-weight="700" fill="#FAFAFA">${esc(s.value)}</text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="846" height="300" viewBox="0 0 846 300" role="img" aria-label="${esc(name)} — Boulder Sunset GitSkin">
  <title>${esc(name)} (${esc(handle)}) — Boulder Sunset</title>
  <defs>
    <clipPath id="hero-clip">
      <rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" rx="${rx}"/>
    </clipPath>
    <filter id="bw-avatar">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.12" intercept="-0.04"/>
        <feFuncG type="linear" slope="1.12" intercept="-0.04"/>
        <feFuncB type="linear" slope="1.12" intercept="-0.04"/>
      </feComponentTransfer>
    </filter>
    <linearGradient id="hero-scrim-h" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#09090B" stop-opacity="0.90"/>
      <stop offset="44%" stop-color="#09090B" stop-opacity="0.72"/>
      <stop offset="68%" stop-color="#09090B" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#09090B" stop-opacity="0.06"/>
    </linearGradient>
    <linearGradient id="hero-scrim-v" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#09090B" stop-opacity="0.45"/>
      <stop offset="30%" stop-color="#09090B" stop-opacity="0.0"/>
      <stop offset="72%" stop-color="#09090B" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#09090B" stop-opacity="0.72"/>
    </linearGradient>
    <linearGradient id="orange-rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="1"/>
      <stop offset="55%" stop-color="${p.accentBright}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  ${
    mode === "light"
      ? `<rect x="0.75" y="0.75" width="844.5" height="298.5" rx="11" fill="#FFFFFF" stroke="#18181B" stroke-width="1.5"/>`
      : `<rect x="0.5" y="0.5" width="845" height="299" rx="10" fill="#09090B" stroke="#27272A" stroke-width="1"/>`
  }

  <g clip-path="url(#hero-clip)">
    <image href="${HERO_SUNSET_URI}" x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" preserveAspectRatio="xMidYMid slice"/>
    <rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" fill="url(#hero-scrim-h)"/>
    <rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" fill="url(#hero-scrim-v)"/>

    <!-- Top orange sunset hairline -->
    <rect x="${pad}" y="${pad}" width="${innerW}" height="2.5" fill="url(#orange-rule)"/>

    <!-- Subtle editorial corner crosshairs -->
    <path d="M ${pad + 16} ${pad + 18} L ${pad + 16} ${pad + 12} L ${pad + 22} ${pad + 12}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.85"/>
    <path d="M ${pad + innerW - 22} ${pad + innerH - 12} L ${pad + innerW - 16} ${pad + innerH - 12} L ${pad + innerW - 16} ${pad + innerH - 18}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.85"/>

    <!-- Top-left Boulder telemetry -->
    <circle cx="${pad + 32}" cy="${pad + 34}" r="3.5" fill="${p.accent}"/>
    <text x="${pad + 44}" y="${pad + 37.5}" font-family='${FONT_MONO}' font-size="10" font-weight="600" letter-spacing="1.4" fill="#E4E4E7">${esc(location)}  <tspan fill="#71717A">//</tspan>  <tspan fill="#A1A1AA">${esc(coords)}</tspan></text>

    <!-- Top-right Sunset Theme Pill -->
    <g transform="translate(${pad + innerW - 166}, ${pad + 20})">
      <rect width="144" height="24" rx="12" fill="rgba(9,9,11,0.68)" stroke="rgba(255,107,26,0.45)" stroke-width="1"/>
      <circle cx="14" cy="12" r="4" fill="${p.accent}"/>
      <text x="25" y="15.5" font-family='${FONT_MONO}' font-size="9" font-weight="700" letter-spacing="1.3" fill="#FAFAFA">ROCKY MTN SUNSET</text>
    </g>

    <!-- Avatar + Name + Handle -->
    ${avatarMarkup}
    <text x="${pad + 96}" y="${pad + 104}" font-family='${FONT_SANS}' font-size="30" font-weight="800" letter-spacing="1.2" fill="#FAFAFA">${esc(name)}</text>
    <text x="${pad + 97}" y="${pad + 125}" font-family='${FONT_MONO}' font-size="12.5" font-weight="600" letter-spacing="0.5" fill="${p.accentBright}">${esc(handle)}</text>

    <!-- Bio / Tagline -->
    ${taglineLines
      .map(
        (line, idx) =>
          `<text x="${pad + 28}" y="${pad + 166 + idx * 19}" font-family='${FONT_SANS}' font-size="13.5" font-weight="400" fill="#D4D4D8">${esc(line)}</text>`
      )
      .join("\n    ")}

    <!-- Thin divider under bio -->
    <line x1="${pad + 28}" y1="${pad + 204}" x2="${pad + 380}" y2="${pad + 204}" stroke="url(#orange-rule)" stroke-width="1"/>

    <!-- Stat pills -->
    ${statsSvg}

    <!-- Bottom-right subtle elevation caption -->
    <text x="${pad + innerW - 22}" y="${pad + innerH - 22}" text-anchor="end" font-family='${FONT_MONO}' font-size="9" font-weight="600" letter-spacing="1.4" fill="rgba(250,250,250,0.72)">FLATIRONS · FRONT RANGE</text>
  </g>
</svg>`;
}

export function renderLink(opts = {}) {
  const mode = opts.mode === "light" ? "light" : "dark";
  const p = getPalette(mode);
  const k = (opts.k || "github").toLowerCase();
  const username = (opts.username || "shamwuo").toLowerCase();
  const repo = opts.r || "";

  let label = opts.label || "";
  if (!label) {
    if (k === "github") label = `@${username}`;
    else if (k === "flagship") label = repo || "Flagship";
    else if (k === "repos") label = "Repositories";
    else if (k === "web") label = "Website";
    else if (k === "location") label = "Boulder, CO";
    else label = k;
  }

  const isPrimary = k === "github" || opts.primary === "1";
  const textWidth = Math.ceil(label.length * 7.2);
  const width = Math.max(92, textWidth + 40);

  const bg = isPrimary ? p.accent : p.pillBg;
  const stroke = isPrimary ? p.accent : p.pillBorder;
  const fg = isPrimary ? p.accentText : p.pillText;
  const iconColor = isPrimary ? p.accentText : p.accent;

  // Clean minimalist 12x12 vector icons
  let icon = `<circle cx="15" cy="16" r="3.5" fill="${iconColor}"/>`;
  if (k === "github") {
    icon = `<path d="M16 10.2a5.8 5.8 0 0 0-1.83 11.3c.29.05.4-.13.4-.28v-1.08c-1.62.35-1.96-.78-1.96-.78-.26-.67-.65-.85-.65-.85-.53-.36.04-.35.04-.35.59.04.9.6.9.6.52.9 1.37.64 1.7.49.05-.38.2-.64.37-.79-1.29-.15-2.65-.65-2.65-2.88 0-.64.23-1.16.6-1.57-.06-.15-.26-.74.06-1.54 0 0 .49-.16 1.6.6a5.5 5.5 0 0 1 2.92 0c1.11-.76 1.6-.6 1.6-.6.32.8.12 1.39.06 1.54.37.41.6.93.6 1.57 0 2.24-1.36 2.73-2.66 2.88.21.18.4.54.4 1.08v1.6c0 .15.1.33.4.28A5.8 5.8 0 0 0 16 10.2z" fill="${iconColor}"/>`;
  } else if (k === "flagship") {
    icon = `<path d="M16 10.5l1.65 3.35 3.7.54-2.68 2.61.63 3.68L16 18.95l-3.3 1.73.63-3.68-2.68-2.61 3.7-.54z" fill="${iconColor}"/>`;
  } else if (k === "repos") {
    icon = `<rect x="11" y="11" width="4" height="4" rx="0.8" fill="${iconColor}"/><rect x="17" y="11" width="4" height="4" rx="0.8" fill="${iconColor}" opacity="0.65"/><rect x="11" y="17" width="4" height="4" rx="0.8" fill="${iconColor}" opacity="0.65"/><rect x="17" y="17" width="4" height="4" rx="0.8" fill="${iconColor}"/>`;
  } else if (k === "web") {
    icon = `<circle cx="16" cy="16" r="5" fill="none" stroke="${iconColor}" stroke-width="1.3"/><path d="M11 16h10M16 11c1.6 1.5 1.6 8.5 0 10M16 11c-1.6 1.5-1.6 8.5 0 10" fill="none" stroke="${iconColor}" stroke-width="1.1"/>`;
  } else if (k === "location") {
    icon = `<path d="M11 20l4-7.5 2.6 4.2 1.7-2.4L21.5 20z" fill="${iconColor}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="32" viewBox="0 0 ${width} 32" role="img" aria-label="${esc(label)}">
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="30.5" rx="6" fill="${bg}" stroke="${stroke}" stroke-width="1.1"/>
  ${icon}
  <text x="29" y="20" font-family='${FONT_MONO}' font-size="11.2" font-weight="700" letter-spacing="0.2" fill="${fg}">${esc(label)}</text>
</svg>`;
}

export function renderHead(opts = {}) {
  const mode = opts.mode === "light" ? "light" : "dark";
  const p = getPalette(mode);
  const n = Number(opts.n) || 1;
  const idx = String(n).padStart(2, "0");

  const defaultTitle = n === 1 ? "SELECTED REPOSITORIES" : "CONTRIBUTION HORIZON";
  const title = (opts.title || defaultTitle).toUpperCase();
  const count = opts.c ? `${String(opts.c).padStart(2, "0")} WORKS` : n === 2 ? "52 WEEKS · FRONT RANGE" : "BOULDER SUNSET";

  const titleWidth = Math.ceil(title.length * 7.8);
  const lineStart = 66 + titleWidth + 14;
  const countWidth = Math.ceil(count.length * 6.8) + 20;
  const lineEnd = 846 - countWidth - 20;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="846" height="36" viewBox="0 0 846 36" role="img" aria-label="${esc(title)}">
  <defs>
    <linearGradient id="head-rule-${n}-${mode}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.95"/>
      <stop offset="28%" stop-color="${p.borderStrong}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${p.border}" stop-opacity="0.5"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="845" height="35" rx="7" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>
  <!-- Sunset index badge -->
  <rect x="9" y="7" width="42" height="22" rx="4" fill="${p.accent}"/>
  <text x="30" y="21.5" text-anchor="middle" font-family='${FONT_MONO}' font-size="10.5" font-weight="800" letter-spacing="0.8" fill="${p.accentText}">${esc(idx)}</text>

  <!-- Title -->
  <text x="64" y="22" font-family='${FONT_MONO}' font-size="11.5" font-weight="700" letter-spacing="1.6" fill="${p.text}">${esc(title)}</text>

  <!-- Connecting sunset hairline -->
  ${
    lineEnd > lineStart + 20
      ? `<line x1="${lineStart}" y1="18" x2="${lineEnd}" y2="18" stroke="url(#head-rule-${n}-${mode})" stroke-width="1.2"/>`
      : ""
  }

  <!-- Right meta tag -->
  <rect x="${846 - countWidth - 10}" y="8" width="${countWidth}" height="20" rx="4" fill="${p.surfaceAlt}" stroke="${p.border}" stroke-width="1"/>
  <text x="${846 - countWidth / 2 - 10}" y="21.2" text-anchor="middle" font-family='${FONT_MONO}' font-size="9.5" font-weight="600" letter-spacing="1" fill="${p.textSecondary}">${esc(count)}</text>
</svg>`;
}

export function renderCard(repo, opts = {}) {
  const mode = opts.mode === "light" ? "light" : "dark";
  const p = getPalette(mode);
  const index = Number(opts.i) || 0;
  const idxLabel = String(index + 1).padStart(2, "0");
  const isFlagship = index === 0;

  const name = opts.title || repo.name || opts.r || "Repository";
  const lang = opts.lang || repo.language || "Code";
  const rawDesc =
    opts.desc ||
    repo.description ||
    `${lang} project by @${(opts.username || "shamwuo").toLowerCase()} · Built in Boulder, CO.`;
  const descLines = wrapLines(rawDesc, 44, 3);
  const updated = formatShortDate(repo.pushedAt);
  const stars = formatNumber(repo.stars);
  const forks = formatNumber(repo.forks);

  const langWidth = Math.max(54, Math.ceil(lang.length * 6.8) + 24);
  const clipId = `card-clip-${index}-${mode}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="417" height="198" viewBox="0 0 417 198" role="img" aria-label="${esc(name)}">
  <title>${esc(name)} — ${esc(lang)}</title>
  <defs>
    <clipPath id="${clipId}">
      <rect x="1" y="1" width="415" height="196" rx="9"/>
    </clipPath>
    <linearGradient id="card-fade-${index}-${mode}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.surface}" stop-opacity="1"/>
      <stop offset="55%" stop-color="${p.surface}" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="${p.surface}" stop-opacity="0.65"/>
    </linearGradient>
    <linearGradient id="card-top-${index}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.accent}"/>
      <stop offset="65%" stop-color="${p.accentBright}" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect x="0.75" y="0.75" width="415.5" height="196.5" rx="9.5" fill="${p.surface}" stroke="${isFlagship ? p.borderStrong : p.border}" stroke-width="${isFlagship ? "1.3" : "1"}"/>

  <g clip-path="url(#${clipId})">
    <!-- Subtle Nano Banana mountain ridge texture along bottom edge -->
    <image href="${CARD_RIDGE_URI}" x="0" y="114" width="417" height="84" preserveAspectRatio="xMidYMax slice" opacity="${p.cardRidgeOpacity}"/>
    <rect x="0" y="100" width="417" height="98" fill="url(#card-fade-${index}-${mode})"/>

    <!-- Top accent bar -->
    ${
      isFlagship
        ? `<rect x="0" y="0" width="417" height="3" fill="url(#card-top-${index})"/>`
        : `<rect x="20" y="0" width="42" height="2.5" rx="1" fill="${p.accent}"/>`
    }

    <!-- Header row: index + flagship badge + language pill -->
    <text x="20" y="30" font-family='${FONT_MONO}' font-size="11" font-weight="800" letter-spacing="1" fill="${p.accent}">${esc(idxLabel)}</text>
    ${
      isFlagship
        ? `<rect x="44" y="17" width="66" height="18" rx="4" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="0.8"/>
           <text x="77" y="29.5" text-anchor="middle" font-family='${FONT_MONO}' font-size="8.5" font-weight="700" letter-spacing="1" fill="${p.accent}">FLAGSHIP</text>`
        : `<text x="44" y="30" font-family='${FONT_MONO}' font-size="9.5" font-weight="600" letter-spacing="1" fill="${p.textMuted}">REPO</text>`
    }

    <!-- Language pill -->
    <g transform="translate(${417 - langWidth - 20}, 15)">
      <rect width="${langWidth}" height="22" rx="11" fill="${p.surfaceAlt}" stroke="${p.border}" stroke-width="1"/>
      <circle cx="11" cy="11" r="3.2" fill="${p.accent}"/>
      <text x="20" y="14.5" font-family='${FONT_MONO}' font-size="10" font-weight="600" fill="${p.textSecondary}">${esc(lang)}</text>
    </g>

    <!-- Repo Name -->
    <text x="20" y="64" font-family='${FONT_SANS}' font-size="21" font-weight="800" letter-spacing="-0.2" fill="${p.text}">${esc(name)}</text>

    <!-- Description -->
    ${descLines
      .map(
        (line, idx) =>
          `<text x="20" y="${90 + idx * 18}" font-family='${FONT_SANS}' font-size="12.5" font-weight="400" fill="${p.textSecondary}">${esc(line)}</text>`
      )
      .join("\n    ")}

    <!-- Footer divider -->
    <line x1="20" y1="156" x2="397" y2="156" stroke="${p.border}" stroke-width="1"/>

    <!-- Footer stats: Stars, Forks, Updated -->
    <g transform="translate(20, 177)">
      <!-- Star icon -->
      <path d="M5.5 -9.5l1.55 3.14 3.46.5-2.5 2.44.59 3.44-3.1-1.63-3.1 1.63.59-3.44-2.5-2.44 3.46-.5z" fill="${p.accent}"/>
      <text x="16" y="-0.5" font-family='${FONT_MONO}' font-size="11" font-weight="700" fill="${p.text}">${esc(stars)}</text>

      <!-- Fork icon -->
      <g transform="translate(56, -10)">
        <circle cx="2.5" cy="2" r="1.6" fill="none" stroke="${p.textMuted}" stroke-width="1.2"/>
        <circle cx="8.5" cy="2" r="1.6" fill="none" stroke="${p.textMuted}" stroke-width="1.2"/>
        <circle cx="5.5" cy="9.5" r="1.6" fill="none" stroke="${p.textMuted}" stroke-width="1.2"/>
        <path d="M2.5 3.8v1.4c0 1.4 3 1.4 3 2.8M8.5 3.8v1.4c0 1.4-3 1.4-3 2.8" fill="none" stroke="${p.textMuted}" stroke-width="1.2"/>
      </g>
      <text x="72" y="-0.5" font-family='${FONT_MONO}' font-size="11" font-weight="600" fill="${p.textSecondary}">${esc(forks)}</text>

      ${
        repo.homepage
          ? `<rect x="108" y="-12" width="44" height="16" rx="3" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="0.7"/>
             <text x="130" y="-1" text-anchor="middle" font-family='${FONT_MONO}' font-size="8.5" font-weight="700" letter-spacing="0.8" fill="${p.accent}">LIVE</text>`
          : ""
      }

      ${
        updated
          ? `<text x="377" y="-0.5" text-anchor="end" font-family='${FONT_MONO}' font-size="9.5" font-weight="600" letter-spacing="0.9" fill="${p.textMuted}">UPD ${esc(updated)}</text>`
          : ""
      }
    </g>
  </g>
</svg>`;
}

export function renderActivity(contrib, profile, opts = {}) {
  const mode = opts.mode === "light" ? "light" : "dark";
  const p = getPalette(mode);
  const handle = `@${(profile?.login || opts.username || "shamwuo").toLowerCase()}`;

  const days = Array.isArray(contrib?.days) ? contrib.days : [];
  const total = formatNumber(contrib?.total ?? 0);
  const streak = contrib?.current ?? 0;
  const longest = contrib?.longest ?? 0;

  // Light mode frames the dusk twilight panorama inside a crisp 6px alpine-paper gallery mat
  const pad = mode === "light" ? 6 : 0;
  const innerW = 846 - pad * 2;
  const innerH = 220 - pad * 2;
  const rx = mode === "light" ? 8 : 10;

  // 52 weeks x 7 days grid — positioned cleanly in the twilight sky above the orange horizon
  const cols = 52;
  const rows = 7;
  const cell = 10.2;
  const gap = 3.2;
  const gridW = cols * cell + (cols - 1) * gap; // ~694px
  const startX = Math.round((846 - gridW) / 2);
  const startY = pad + 40;

  const paddedDays = days.slice(-364);
  while (paddedDays.length < 364) {
    paddedDays.unshift({ date: "", count: 0, level: 0 });
  }

  let cellsSvg = "";
  for (let i = 0; i < paddedDays.length; i++) {
    const col = Math.floor(i / rows);
    const row = i % rows;
    const d = paddedDays[i];
    const lvl = Math.min(4, Math.max(0, d.level || 0));
    const fill = p.heat[lvl];
    const x = (startX + col * (cell + gap)).toFixed(1);
    const y = (startY + row * (cell + gap)).toFixed(1);
    const strokeAttr =
      lvl === 4
        ? ` stroke="#FFB36B" stroke-width="0.6"`
        : lvl === 0
        ? ` stroke="${p.heatStroke}" stroke-width="0.6"`
        : "";
    cellsSvg += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.2" fill="${fill}"${strokeAttr}/>`;
  }

  // Legend squares
  const legendX = pad + innerW - 142;
  const legendY = pad + innerH - 22;
  const legendSquares = p.heat
    .map(
      (c, idx) =>
        `<rect x="${legendX + 34 + idx * 13}" y="${legendY - 8.5}" width="9.5" height="9.5" rx="2" fill="${c}" stroke="rgba(255,255,255,0.12)" stroke-width="0.5"/>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="846" height="220" viewBox="0 0 846 220" role="img" aria-label="${esc(handle)} Contribution Horizon">
  <title>${esc(handle)} — Boulder Sunset Contribution Horizon</title>
  <defs>
    <clipPath id="act-clip-${mode}">
      <rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" rx="${rx}"/>
    </clipPath>
    <linearGradient id="act-scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#09090B" stop-opacity="0.88"/>
      <stop offset="48%" stop-color="#09090B" stop-opacity="0.58"/>
      <stop offset="72%" stop-color="#09090B" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#09090B" stop-opacity="0.55"/>
    </linearGradient>
  </defs>

  ${
    mode === "light"
      ? `<rect x="0.75" y="0.75" width="844.5" height="218.5" rx="11" fill="#FFFFFF" stroke="#18181B" stroke-width="1.5"/>`
      : `<rect x="0.5" y="0.5" width="845" height="219" rx="10" fill="#09090B" stroke="#27272A" stroke-width="1"/>`
  }

  <g clip-path="url(#act-clip-${mode})">
    <!-- Nano Banana Rocky Mountain Dusk Horizon -->
    <image href="${ACTIVITY_DUSK_URI}" x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" preserveAspectRatio="xMidYMax slice"/>
    <rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" fill="url(#act-scrim)"/>

    <!-- Header bar -->
    <g transform="translate(${pad + 24}, ${pad + 26})">
      <path d="M0 0 L6 -8 L11 -1 L15 -6 L20 0 Z" fill="${p.accent}"/>
      <text x="28" y="-1" font-family='${FONT_MONO}' font-size="10.5" font-weight="700" letter-spacing="1.5" fill="#FAFAFA">CONTRIBUTION HORIZON <tspan fill="#71717A">//</tspan> <tspan fill="${p.accentBright}">${esc(handle)}</tspan></text>
    </g>

    <!-- Right telemetry stats -->
    <text x="${pad + innerW - 24}" y="${pad + 25}" text-anchor="end" font-family='${FONT_MONO}' font-size="10" font-weight="600" letter-spacing="1" fill="#A1A1AA">TOTAL <tspan fill="#FAFAFA" font-weight="800">${esc(total)}</tspan>   ·   STREAK <tspan fill="${p.accentBright}" font-weight="800">${esc(streak)}D</tspan>   ·   BEST <tspan fill="#FAFAFA" font-weight="800">${esc(longest)}D</tspan></text>

    <!-- 52x7 Heatmap -->
    <g>${cellsSvg}</g>

    <!-- Footer telemetry & legend -->
    <text x="${pad + 24}" y="${legendY}" font-family='${FONT_MONO}' font-size="9" font-weight="600" letter-spacing="1.3" fill="rgba(228,228,231,0.78)">BOULDER, COLORADO · FRONT RANGE DUSK</text>

    <text x="${legendX}" y="${legendY}" font-family='${FONT_MONO}' font-size="8.5" font-weight="600" letter-spacing="0.8" fill="#A1A1AA">LESS</text>
    ${legendSquares}
    <text x="${legendX + 104}" y="${legendY}" font-family='${FONT_MONO}' font-size="8.5" font-weight="600" letter-spacing="0.8" fill="#A1A1AA">MORE</text>
  </g>
</svg>`;
}

export function renderReadmeMarkdown({
  username = "ShamWuo",
  baseUrl = "https://your-gitskin-host.vercel.app",
  repos = ["Prasic", "Neyro", "swux", "Serify"],
  tagline = "",
  staticMode = false,
}) {
  const u = username;
  const qTag = tagline ? `&amp;tagline=${encodeURIComponent(tagline)}` : "";
  const url = (section, params, mode) => {
    if (staticMode) {
      return `./rendered/${section}-${mode}.svg`;
    }
    return `${baseUrl.replace(/\/$/, "")}/api/section/${section}?${params}&amp;mode=${mode}`;
  };

  const pic = (section, params, alt, attrs, staticKey) => {
    const darkSrc = staticMode ? `./rendered/${staticKey}-dark.svg` : url(section, params, "dark");
    const lightSrc = staticMode ? `./rendered/${staticKey}-light.svg` : url(section, params, "light");
    return `<picture><source media="(prefers-color-scheme: dark)" srcset="${darkSrc}"><img src="${lightSrc}" alt="${alt}" ${attrs}></picture>`;
  };

  const r0 = repos[0] || "Prasic";
  const r1 = repos[1] || "Neyro";
  const r2 = repos[2] || "swux";
  const r3 = repos[3] || "Serify";

  return `<p>
  <a href="https://github.com/${u}">
    ${pic("skin-hero", `username=${u}${qTag}`, `${u} — Boulder Sunset`, 'width="100%"', "hero")}
  </a>
</p>

<p>
  <a href="https://github.com/${u}">${pic("skin-link", `username=${u}&amp;k=github`, `@${u.toLowerCase()}`, 'height="32"', "link-github")}</a>
  <a href="https://github.com/${u}/${r0}">${pic("skin-link", `username=${u}&amp;k=flagship&amp;r=${encodeURIComponent(r0)}`, r0, 'height="32"', "link-flagship")}</a>
  <a href="https://github.com/${u}?tab=repositories">${pic("skin-link", `username=${u}&amp;k=repos`, "Repositories", 'height="32"', "link-repos")}</a>
  <a href="https://maps.google.com/?q=Boulder,CO">${pic("skin-link", `username=${u}&amp;k=location`, "Boulder, CO", 'height="32"', "link-location")}</a>
</p>

<p>
  ${pic("skin-head", `n=1&amp;c=${repos.length}`, "Selected Repositories", 'width="100%"', "head-repos")}
</p>

<p>
  <a href="https://github.com/${u}/${r0}">${pic("skin-card", `username=${u}&amp;i=0&amp;r=${encodeURIComponent(r0)}`, r0, 'width="49%"', "card-0")}</a>&nbsp;<a href="https://github.com/${u}/${r1}">${pic("skin-card", `username=${u}&amp;i=1&amp;r=${encodeURIComponent(r1)}`, r1, 'width="49%"', "card-1")}</a>
</p>

<p>
  <a href="https://github.com/${u}/${r2}">${pic("skin-card", `username=${u}&amp;i=2&amp;r=${encodeURIComponent(r2)}`, r2, 'width="49%"', "card-2")}</a>&nbsp;<a href="https://github.com/${u}/${r3}">${pic("skin-card", `username=${u}&amp;i=3&amp;r=${encodeURIComponent(r3)}`, r3, 'width="49%"', "card-3")}</a>
</p>

<p>
  ${pic("skin-head", `n=2`, "Contribution Horizon", 'width="100%"', "head-activity")}
</p>

<p>
  <a href="https://github.com/${u}">
    ${pic("skin-activity", `username=${u}`, `${u}'s contribution horizon`, 'width="100%"', "activity")}
  </a>
</p>

<sub>Boulder Sunset GitSkin · Monochrome + Alpenglow · Self-hosted</sub>
`;
}
