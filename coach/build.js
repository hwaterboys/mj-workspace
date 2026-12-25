#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const COACH = __dirname;
const ROOT = path.join(COACH, "..");
const SITE = "https://mjworkspace.com";
const BASE = "/coach";
const BRAND = "Coach: At-Home Sports Drills";
const TODAY = new Date().toISOString().slice(0, 10);

const PALETTE = [
  ["#1d4ed8", "#e6efff"],
  ["#9a3412", "#ffece3"],
  ["#166534", "#e2f7ea"],
  ["#6d28d9", "#f1e8fd"],
  ["#9d174d", "#fde6f1"],
  ["#0f766e", "#e0f5f7"]
];
const SPACE_LABEL = { indoor: "Indoor", backyard: "Backyard", driveway: "Driveway" };
const EQUIP_LABEL = { none: "No equipment", household: "Household items", gear: "Basic sports gear" };

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function loadData() {
  const context = { window: {}, console };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(COACH, "data", "drills.js"), "utf8"), context);
  vm.runInContext(fs.readFileSync(path.join(COACH, "data", "more-sports.js"), "utf8"), context);
  const data = context.window.COACH_DATA;
  if (!data || !Array.isArray(data.sports)) throw new Error("Could not load COACH_DATA");
  const sports = data.sports.concat([data.general]);
  for (const sport of sports) {
    const used = new Set();
    for (const drill of sport.drills) {
      let slug = slugify(drill.name);
      if (used.has(slug)) slug = `${slug}-${drill.id}`;
      used.add(slug);
      drill.slug = slug;
    }
  }
  return data;
}

function catColor(sport, cat) {
  const i = Math.max(0, (sport.categories || []).indexOf(cat));
  return PALETTE[i % PALETTE.length];
}

function ageText(drill) {
  return drill.ages[1] >= 99 ? `${drill.ages[0]}+` : `${drill.ages[0]}–${drill.ages[1]}`;
}

function fitsAge(drill, group) {
  if (!group) return true;
  return drill.ages[0] <= group.max && drill.ages[1] >= group.min;
}

function sportPath(sportId, ageId) {
  return ageId ? `${BASE}/${sportId}/${ageId}/` : `${BASE}/${sportId}/`;
}

function drillPath(sport, drill) {
  return `${BASE}/${sport.id}/drills/${drill.slug}/`;
}

function abs(urlPath) {
  return SITE + urlPath;
}

function writeFile(filePath, contents) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, contents);
}

function cleanGenerated() {
  const keep = new Set(["build.js", "README.md", "favicon.svg", "css", "js", "data"]);
  for (const name of fs.readdirSync(COACH)) {
    if (keep.has(name)) continue;
    fs.rmSync(path.join(COACH, name), { recursive: true, force: true });
  }
}

function breadcrumbs(items) {
  const lis = items
    .map((item, i) => {
      if (i === items.length - 1) return `<li aria-current="page">${escapeHtml(item.name)}</li>`;
      return `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.name)}</a></li>`;
    })
    .join("");
  return `<nav class="breadcrumbs wrap" aria-label="Breadcrumb"><ol>${lis}</ol></nav>`;
}

function jsonLd(items) {
  return `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.href)
    }))
  })}</script>`;
}

function layout({ title, description, canonical, page, sportId, ageId, drillId, body, crumbs }) {
  const crumbHtml = crumbs && crumbs.length ? breadcrumbs(crumbs) : "";
  const ld = crumbs && crumbs.length ? jsonLd(crumbs) : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escapeHtml(BRAND)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <link rel="icon" href="/coach/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/coach/css/styles.css">
  ${ld}
</head>
<body data-page="${escapeHtml(page)}"${sportId ? ` data-sport="${escapeHtml(sportId)}"` : ""}${ageId ? ` data-age="${escapeHtml(ageId)}"` : ""}${drillId ? ` data-drill="${escapeHtml(drillId)}"` : ""}>
  <div class="print-header" aria-hidden="true">${escapeHtml(BRAND)} · At-home drills</div>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/coach/" aria-label="${escapeHtml(BRAND)} home">
        <span class="brand-mark" aria-hidden="true">C</span>
        <span class="brand-text">Coach: <strong>At-Home Sports Drills</strong></span>
      </a>
      <nav class="header-nav" aria-label="Main">
        <a class="hub-link" href="/">MJ Workspace</a>
        <a class="nav-btn" href="/coach/"${page === "home" ? ' aria-current="page"' : ""}>Find drills</a>
        <a class="nav-btn" id="favNavBtn" href="/coach/favorites/"${page === "favorites" ? ' aria-current="page"' : ""}>
          ★ Favorites <span class="fav-count" id="favCount">0</span>
        </a>
      </nav>
    </div>
  </header>
  ${crumbHtml}
  ${body}
  <footer class="site-footer">
    <div class="wrap">
      <nav class="footer-nav" aria-label="Footer">
        <a href="/coach/">Find drills</a>
        <a href="/coach/about/">About</a>
        <a href="/coach/privacy/">Privacy</a>
        <a href="/">MJ Workspace</a>
      </nav>
      <p><strong>${escapeHtml(BRAND)}</strong> — general training ideas for home practice. Adults should supervise young athletes, check that the space is safe, and stop any drill that causes pain. This isn't medical advice. Follow your coach's, league's, and doctor's guidance.</p>
    </div>
  </footer>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="/coach/data/drills.js"></script>
  <script src="/coach/data/more-sports.js"></script>
  <script src="/coach/js/app.js"></script>
</body>
</html>
`;
}

function ageChips(data, sportId, selected) {
  return data.ageGroups
    .map((g) => {
      const label = g.id === "adult" ? "Adult" : g.id;
      if (sportId) {
        const current = selected === g.id ? ' aria-current="page"' : "";
        return `<a class="age-chip" role="radio" aria-checked="${selected === g.id ? "true" : "false"}" data-group="${g.id}" href="${sportPath(sportId, g.id)}"${current}>${escapeHtml(label)}</a>`;
      }
      return `<button type="button" class="age-chip" role="radio" aria-checked="false" data-group="${g.id}">${escapeHtml(label)}</button>`;
    })
    .join("");
}

function searchForm(data, sport, ageId) {
  const ageOptions = data.ageGroups
    .map((g) => `<option value="${g.id}"${ageId === g.id ? " selected" : ""}>${escapeHtml(g.label)}</option>`)
    .join("");
  return `<form class="search-card" id="searchForm" autocomplete="off" novalidate>
          <div class="field field-sport">
            <label for="sportInput">Sport</label>
            <div class="combo" id="sportCombo">
              <input id="sportInput" type="text" placeholder="e.g. Basketball, soccer, baseball…" role="combobox"
                     aria-autocomplete="list" aria-expanded="false" aria-controls="sportList" spellcheck="false"${sport ? ` value="${escapeHtml(sport.name)}"` : ""}>
              <ul id="sportList" class="combo-list" role="listbox" aria-label="Sport suggestions" hidden></ul>
            </div>
          </div>
          <div class="field field-age">
            <label for="ageInput">Athlete's age</label>
            <div class="age-row">
              <input id="ageInput" type="number" min="3" max="99" inputmode="numeric" placeholder="Age">
              <span class="or" aria-hidden="true">or</span>
              <div class="age-groups" role="radiogroup" aria-label="Age group" id="ageGroups">${ageChips(data, sport && sport.id !== "general" ? sport.id : "", ageId)}</div>
            </div>
          </div>
          <button class="btn btn-primary btn-go" type="submit">Show drills <span aria-hidden="true">→</span></button>
          <p class="form-msg" id="formMsg" role="alert"></p>
        </form>`;
}

function tiles(data) {
  return data.sports
    .map((s, i) => {
      return `<a class="sport-tile" href="${sportPath(s.id)}" data-sport="${s.id}" style="--tile:${PALETTE[i % PALETTE.length][1]}">
          <span class="tile-emoji" aria-hidden="true">${s.emoji}</span><span class="tile-name">${escapeHtml(s.name)}</span>
          <span class="tile-count">${s.drills.length} drills</span></a>`;
    })
    .join("\n        ");
}

function drillCard(drill, sport, opts = {}) {
  const c = catColor(sport, drill.category);
  const href = drillPath(sport, drill);
  const list = (arr, tag) => `<${tag}>${arr.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</${tag}>`;
  return `<article class="drill-card" id="card-${escapeHtml(drill.id)}" data-id="${escapeHtml(drill.id)}" style="--cat:${c[0]};--cat-bg:${c[1]}" aria-labelledby="t-${escapeHtml(drill.id)}">
        <div class="drill-top"><div class="drill-tags">
          ${opts.showSport ? `<span class="tag tag-sport">${sport.emoji} ${escapeHtml(sport.name)}</span>` : ""}
          <span class="tag tag-cat">${escapeHtml(drill.category)}</span><span class="tag tag-${escapeHtml(drill.difficulty)}">${escapeHtml(drill.difficulty)}</span></div>
          <h3 class="drill-name" id="t-${escapeHtml(drill.id)}"><a href="${href}">${escapeHtml(drill.name)}</a></h3>
          <dl class="meta">
            <div><dt>Ages</dt><dd>${ageText(drill)}</dd></div>
            <div><dt>Time</dt><dd>~${drill.minutes} min</dd></div>
            <div><dt>Space</dt><dd>${drill.space.map((s) => SPACE_LABEL[s]).join(", ")}</dd></div>
            <div><dt>Gear</dt><dd>${EQUIP_LABEL[drill.equip]}</dd></div>
            <div class="full"><dt>Need</dt><dd>${escapeHtml(drill.equipment.join(", "))}</dd></div>
            <div class="full"><dt>Reps</dt><dd>${escapeHtml(drill.reps)}</dd></div>
          </dl></div>
        <details${opts.open ? " open" : ""}><summary>How to do it</summary><div class="drill-body">
          <h4>Steps</h4>${list(drill.steps, "ol")}
          <h4>Coaching tips</h4>${list(drill.tips, "ul")}
          <h4>Common mistakes</h4>${list(drill.mistakes, "ul")}
          <div class="safety-box"><h4>Safety</h4><p style="margin:0">${escapeHtml(drill.safety)}</p></div>
          <div class="progress-box"><h4>Level up</h4><p style="margin:0">${escapeHtml(drill.progress)}</p></div>
        </div></details>
        <div class="drill-actions">
          <button type="button" class="btn btn-ghost btn-sm fav-btn" data-fav="${escapeHtml(drill.id)}" aria-pressed="false" aria-label="Save ${escapeHtml(drill.name)} to favorites">☆ Save</button>
          <button type="button" class="btn btn-ghost btn-sm" data-print="${escapeHtml(drill.id)}" aria-label="Print ${escapeHtml(drill.name)}">🖨 Print</button>
          <a class="btn btn-ghost btn-sm" href="${href}">View drill</a>
        </div></article>`;
}

function safetyNotice(sport) {
  if (!sport.notice) return `<div class="notice notice-safety" id="safetyNotice" hidden></div>`;
  const extra =
    sport.id === "baseball"
      ? ` Read the official guidance at <a href="https://www.mlb.com/pitch-smart" rel="noopener noreferrer">MLB Pitch Smart</a>.`
      : "";
  return `<div class="notice notice-safety" id="safetyNotice"><strong>Safety first</strong>${escapeHtml(sport.notice)}${extra}</div>`;
}

function filters(sport, data, ageId) {
  const cats = sport.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  const ages = data.ageGroups.map((g) => `<option value="${g.id}"${ageId === g.id ? " selected" : ""}>${escapeHtml(g.label)}</option>`).join("");
  return `<form class="filters" id="filters" aria-label="Filter drills">
        <div class="filter">
          <label for="fAge">Age group</label>
          <select id="fAge"><option value="all"${!ageId ? " selected" : ""}>All ages</option>${ages}</select>
        </div>
        <div class="filter">
          <label for="fCategory">Skill</label>
          <select id="fCategory"><option value="">All skills</option>${cats}</select>
        </div>
        <div class="filter">
          <label for="fEquip">Equipment</label>
          <select id="fEquip">
            <option value="">Any equipment</option>
            <option value="none">No equipment</option>
            <option value="household">Household items or less</option>
            <option value="gear">Basic sports gear</option>
          </select>
        </div>
        <div class="filter">
          <label for="fSpace">Where</label>
          <select id="fSpace">
            <option value="">Indoor or outdoor</option>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor (backyard / driveway)</option>
          </select>
        </div>
        <div class="filter">
          <label for="fDuration">Time</label>
          <select id="fDuration">
            <option value="">Any length</option>
            <option value="short">5 min or less</option>
            <option value="medium">6–8 min</option>
            <option value="long">9+ min</option>
          </select>
        </div>
        <button type="button" class="btn btn-link" id="resetFilters">Reset filters</button>
      </form>`;
}

function ageLinkRow(sport, data, current) {
  return `<p class="age-links">${data.ageGroups
    .map((g) => `<a class="age-chip" href="${sportPath(sport.id, g.id)}"${current === g.id ? ' aria-current="page"' : ""}>${escapeHtml(g.label)}</a>`)
    .join("")}</p>`;
}

function otherSports(data, currentId) {
  return `<nav class="sport-links" aria-label="Other sports">${data.sports
    .filter((s) => s.id !== currentId)
    .map((s) => `<a class="age-chip" href="${sportPath(s.id)}">${s.emoji} ${escapeHtml(s.name)}</a>`)
    .join("")}</nav>`;
}

function resultsSection(data, sport, ageGroup) {
  const drills = sport.drills.filter((d) => fitsAge(d, ageGroup));
  const ageLabel = ageGroup ? ageGroup.label : "All ages";
  return `<section class="wrap results" id="results" aria-labelledby="resultsTitle">
      <div class="results-head">
        <div>
          <p class="eyebrow dark" id="resultsEyebrow">${escapeHtml(ageLabel)}</p>
          <h2 id="resultsTitle" class="results-title"><span aria-hidden="true">${sport.emoji}</span> ${escapeHtml(sport.name)} drills</h2>
          <p class="results-sub" id="resultsCount" aria-live="polite">${drills.length} drill${drills.length === 1 ? "" : "s"} you can do at home</p>
        </div>
        <div class="results-actions">
          <button type="button" class="btn btn-accent" id="buildPracticeBtn"${drills.length ? "" : " disabled"}>⚡ Build a 20-minute home practice</button>
          <button type="button" class="btn btn-ghost" id="printAllBtn">🖨 Print drills</button>
        </div>
      </div>
      <div class="notice" id="unknownNotice" hidden role="status"></div>
      ${safetyNotice(sport)}
      ${ageLinkRow(sport, data, ageGroup && ageGroup.id)}
      ${filters(sport, data, ageGroup && ageGroup.id)}
      <section class="practice" id="practicePlan" hidden aria-labelledby="practiceTitle" tabindex="-1"></section>
      <div class="drill-grid" id="drillGrid">
        ${drills.map((d) => drillCard(d, sport)).join("\n        ")}
      </div>
      <p class="empty" id="emptyMsg" hidden>No drills match those filters. Try <button type="button" class="btn-link inline" id="emptyReset">resetting the filters</button>.</p>
      <div class="related">
        <h2 class="section-title">More sports</h2>
        ${otherSports(data, sport.id)}
      </div>
    </section>`;
}

function homePage(data) {
  const crumbs = [
    { name: "MJ Workspace", href: "/" },
    { name: "Coach", href: "/coach/" }
  ];
  const body = `<main id="main">
    <section class="hero" aria-labelledby="heroTitle">
      <div class="wrap hero-inner">
        <p class="eyebrow">Driveway. Backyard. Living room.</p>
        <h1 id="heroTitle">At-home drills for <span class="hl">every athlete</span>.</h1>
        <p class="lede">Enter a sport and an age. Get practical drills you can do at home, with step-by-step instructions, coaching tips, and safety notes.</p>
        ${searchForm(data)}
      </div>
    </section>
    <section class="wrap tiles-section" id="tilesSection" aria-labelledby="tilesTitle">
      <h2 id="tilesTitle" class="section-title">Pick a sport</h2>
      <div class="sport-tiles" id="sportTiles">
        ${tiles(data)}
      </div>
    </section>
    <section class="wrap results" id="results" hidden aria-labelledby="resultsTitle">
      <div class="results-head">
        <div>
          <p class="eyebrow dark" id="resultsEyebrow"></p>
          <h2 id="resultsTitle" class="results-title"></h2>
          <p class="results-sub" id="resultsCount" aria-live="polite"></p>
        </div>
        <div class="results-actions">
          <button type="button" class="btn btn-accent" id="buildPracticeBtn">⚡ Build a 20-minute home practice</button>
          <button type="button" class="btn btn-ghost" id="printAllBtn">🖨 Print drills</button>
        </div>
      </div>
      <div class="notice" id="unknownNotice" hidden role="status"></div>
      <div class="notice notice-safety" id="safetyNotice" hidden></div>
      ${filters({ categories: [] }, data)}
      <section class="practice" id="practicePlan" hidden aria-labelledby="practiceTitle" tabindex="-1"></section>
      <div class="drill-grid" id="drillGrid"></div>
      <p class="empty" id="emptyMsg" hidden>No drills match those filters. Try <button type="button" class="btn-link inline" id="emptyReset">resetting the filters</button>.</p>
    </section>
    <section class="wrap results" id="favorites" hidden aria-labelledby="favTitle">
      <div class="drill-grid" id="favGrid"></div>
    </section>
    <section class="wrap how" aria-labelledby="howTitle" id="howSection">
      <h2 id="howTitle" class="section-title">How it works</h2>
      <ol class="how-steps">
        <li><span class="how-num">1</span><strong>Pick a sport &amp; age.</strong> Drills are matched to the athlete's age group.</li>
        <li><span class="how-num">2</span><strong>Filter for your space.</strong> No gear? Living room only? Short on time? Narrow it down.</li>
        <li><span class="how-num">3</span><strong>Build a practice.</strong> One tap gives a 20-minute plan: warm-up, skills, cool-down.</li>
      </ol>
    </section>
  </main>`;
  return layout({
    title: `${BRAND}`,
    description: "Pick a sport and an age to get at-home drills with step-by-step instructions, safety notes, and a 20-minute practice builder.",
    canonical: abs("/coach/"),
    page: "home",
    crumbs,
    body
  });
}

function sportPage(data, sport, ageGroup) {
  const ageBit = ageGroup ? ` for ${ageGroup.label.toLowerCase()}` : "";
  const title = ageGroup
    ? `${sport.name} drills for ${ageGroup.label} · ${BRAND}`
    : `${sport.name} at-home drills · ${BRAND}`;
  const description = ageGroup
    ? `${sport.name} drills you can do at home for ${ageGroup.label.toLowerCase()}, with steps, safety notes, and a 20-minute practice builder.`
    : `At-home ${sport.name} drills by age, with step-by-step instructions, safety notes, filters, and a 20-minute practice builder.`;
  const canonical = abs(sportPath(sport.id, ageGroup && ageGroup.id));
  const crumbs = [
    { name: "MJ Workspace", href: "/" },
    { name: "Coach", href: "/coach/" },
    { name: sport.name, href: sportPath(sport.id) }
  ];
  if (ageGroup) crumbs.push({ name: ageGroup.label, href: sportPath(sport.id, ageGroup.id) });
  const body = `<main id="main">
    <section class="hero" aria-labelledby="heroTitle">
      <div class="wrap hero-inner">
        <p class="eyebrow">${escapeHtml(sport.name)} · home practice</p>
        <h1 id="heroTitle">${escapeHtml(sport.name)} drills${escapeHtml(ageBit)}</h1>
        <p class="lede">Practical ${escapeHtml(sport.name.toLowerCase())} drills for home, matched to age, with steps, tips, and safety notes.</p>
        ${searchForm(data, sport, ageGroup && ageGroup.id)}
      </div>
    </section>
    ${resultsSection(data, sport, ageGroup)}
    <section class="wrap tiles-section" id="tilesSection" aria-labelledby="tilesTitle">
      <h2 id="tilesTitle" class="section-title">Pick a sport</h2>
      <div class="sport-tiles" id="sportTiles">
        ${tiles(data)}
      </div>
    </section>
  </main>`;
  return layout({
    title,
    description,
    canonical,
    page: ageGroup ? "age" : "sport",
    sportId: sport.id,
    ageId: ageGroup && ageGroup.id,
    crumbs,
    body
  });
}

function drillPage(data, sport, drill) {
  const related = sport.drills.filter((d) => d.id !== drill.id).slice(0, 6);
  const crumbs = [
    { name: "MJ Workspace", href: "/" },
    { name: "Coach", href: "/coach/" },
    { name: sport.name, href: sportPath(sport.id) },
    { name: drill.name, href: drillPath(sport, drill) }
  ];
  const body = `<main id="main">
    <section class="wrap results" id="results" aria-labelledby="resultsTitle">
      <div class="results-head">
        <div>
          <p class="eyebrow dark" id="resultsEyebrow">${escapeHtml(sport.name)}</p>
          <h1 id="resultsTitle" class="results-title">${escapeHtml(drill.name)}</h1>
          <p class="results-sub">${escapeHtml(drill.category)} · ${escapeHtml(drill.difficulty)} · ages ${ageText(drill)}</p>
        </div>
        <div class="results-actions">
          <a class="btn btn-ghost" href="${sportPath(sport.id)}">All ${escapeHtml(sport.name)} drills</a>
          <button type="button" class="btn btn-ghost" id="printAllBtn">🖨 Print drill</button>
        </div>
      </div>
      ${safetyNotice(sport)}
      ${ageLinkRow(sport, data)}
      <div class="drill-grid" id="drillGrid">
        ${drillCard(drill, sport, { open: true })}
      </div>
      <section class="practice" id="practicePlan" hidden aria-labelledby="practiceTitle" tabindex="-1"></section>
    </section>
    <section class="wrap related" aria-labelledby="relatedTitle">
      <h2 id="relatedTitle" class="section-title">More ${escapeHtml(sport.name)} drills</h2>
      <ul>
        ${related.map((d) => `<li><a href="${drillPath(sport, d)}">${escapeHtml(d.name)}</a></li>`).join("\n        ")}
      </ul>
    </section>
  </main>`;
  return layout({
    title: `${drill.name} · ${sport.name} drill · ${BRAND}`,
    description: `${drill.name}: an at-home ${sport.name} drill for ages ${ageText(drill)}. ${drill.steps[0]}`,
    canonical: abs(drillPath(sport, drill)),
    page: "drill",
    sportId: sport.id,
    drillId: drill.id,
    crumbs,
    body
  });
}

function favoritesPage() {
  const crumbs = [
    { name: "MJ Workspace", href: "/" },
    { name: "Coach", href: "/coach/" },
    { name: "Favorites", href: "/coach/favorites/" }
  ];
  const body = `<main id="main">
    <section class="wrap results" id="favorites" aria-labelledby="favTitle">
      <div class="results-head">
        <div>
          <p class="eyebrow dark">Saved on this device</p>
          <h1 id="favTitle" class="results-title">★ Your favorite drills</h1>
          <p class="results-sub" id="favSub"></p>
        </div>
        <div class="results-actions">
          <button type="button" class="btn btn-ghost" id="printFavBtn">🖨 Print favorites</button>
        </div>
      </div>
      <div class="drill-grid" id="favGrid">
        <p class="empty" style="grid-column:1/-1">No favorites yet. Tap <strong>☆ Save</strong> on any drill to keep it here (saved in this browser).</p>
      </div>
    </section>
  </main>`;
  return layout({
    title: `Favorite drills · ${BRAND}`,
    description: "Drills you saved in this browser. Favorites stay on this device and are not uploaded.",
    canonical: abs("/coach/favorites/"),
    page: "favorites",
    crumbs,
    body
  });
}

function aboutPage() {
  const crumbs = [
    { name: "MJ Workspace", href: "/" },
    { name: "Coach", href: "/coach/" },
    { name: "About", href: "/coach/about/" }
  ];
  const body = `<main id="main">
    <article class="wrap prose">
      <p class="eyebrow dark">About this site</p>
      <h1>About ${escapeHtml(BRAND)}</h1>
      <p>This site collects general at-home practice ideas for youth and adult athletes. Pick a sport and an age group to see drills you can try in a driveway, backyard, or living room, then filter by skill, equipment, space, or time. You can also build a 20-minute practice with a warm-up, skill drills, and a cool-down.</p>
      <h2>General ideas, not a coaching review</h2>
      <p>The drills are general home-practice ideas. They have not been reviewed by a coach, athletic trainer, or clinician for your athlete. Use them as a starting point, and follow the guidance of your coach, league, and doctor.</p>
      <h2>Safety</h2>
      <p>Adults should supervise young athletes, clear the practice space, use suitable equipment, and stop any drill that causes pain. These pages are not medical advice. Contact sports, live wrestling, stunting, tumbling, and similar high-risk work belong in coached practice with the right mats, spotters, and progressions.</p>
      <p>Youth pitchers need extra care for growing arms. Follow age-based pitch counts and rest, and read <a href="https://www.mlb.com/pitch-smart" rel="noopener noreferrer">MLB Pitch Smart</a> before adding pitching work at home.</p>
      <h2>Who it is for</h2>
      <p>Parents, guardians, and athletes looking for simple practice they can do at home between team sessions. The library covers 24 sports plus general athletic drills when a sport is not listed yet.</p>
    </article>
  </main>`;
  return layout({
    title: `About · ${BRAND}`,
    description: "What Coach: At-Home Sports Drills is, that the drills are general home-practice ideas, and the safety notes parents should read first.",
    canonical: abs("/coach/about/"),
    page: "about",
    crumbs,
    body
  });
}

function privacyPage() {
  const crumbs = [
    { name: "MJ Workspace", href: "/" },
    { name: "Coach", href: "/coach/" },
    { name: "Privacy", href: "/coach/privacy/" }
  ];
  const body = `<main id="main">
    <article class="wrap prose">
      <p class="eyebrow dark">For parents and guardians</p>
      <h1>Privacy</h1>
      <p>This page explains how ${escapeHtml(BRAND)} handles information. It is written for parents and guardians helping a young athlete practice at home.</p>
      <h2>No personal data collected</h2>
      <p>The site does not ask for names, emails, ages to store, photos, or accounts. There is no sign-in. Searching for a sport or tapping an age group happens in your browser.</p>
      <h2>Favorites stay in the browser</h2>
      <p>If you tap Save on a drill, that choice is stored in this browser's local storage on this device only. Favorites are not sent to a server, and they do not follow you to another phone or computer. Clearing site data in the browser removes them.</p>
      <h2>No analytics or ads yet</h2>
      <p>This site does not use analytics, advertising, or third-party trackers. Pages load the drill library and scripts from mjworkspace.com only.</p>
      <h2>Links to other sites</h2>
      <p>Some safety notes link to outside resources such as <a href="https://www.mlb.com/pitch-smart" rel="noopener noreferrer">MLB Pitch Smart</a>. Those sites have their own privacy practices.</p>
      <h2>Questions</h2>
      <p>This project lives on the <a href="/">MJ Workspace</a> hub. If the privacy practices change, this page will be updated.</p>
    </article>
  </main>`;
  return layout({
    title: `Privacy · ${BRAND}`,
    description: "Privacy notes for parents: Coach collects no personal data, favorites stay in the browser, and there are no analytics or ads yet.",
    canonical: abs("/coach/privacy/"),
    page: "privacy",
    crumbs,
    body
  });
}

function collectCoachUrls(data) {
  const urls = [
    { loc: "/coach/", priority: "1.0" },
    { loc: "/coach/about/", priority: "0.4" },
    { loc: "/coach/privacy/", priority: "0.3" },
    { loc: "/coach/favorites/", priority: "0.3" }
  ];
  const sports = data.sports.concat([data.general]);
  for (const sport of sports) {
    urls.push({ loc: sportPath(sport.id), priority: "0.8" });
    for (const group of data.ageGroups) urls.push({ loc: sportPath(sport.id, group.id), priority: "0.7" });
    for (const drill of sport.drills) urls.push({ loc: drillPath(sport, drill), priority: "0.6" });
  }
  return urls;
}

function writeSitemap(coachUrls) {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, "projects.json"), "utf8"));
  const hub = ["/"].concat(
    config.projects
      .filter((project) => project.slug !== "coach")
      .map((project) => `/${project.slug}/`)
  );
  const urls = hub
    .map((loc) => `  <url><loc>${SITE}${loc}</loc><lastmod>${TODAY}</lastmod></url>`)
    .concat(
      coachUrls.map(
        (u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${TODAY}</lastmod><priority>${u.priority}</priority></url>`
      )
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml);
}

function writeRobots() {
  const txt = `User-agent: *
Allow: /
Disallow: /cars/search/

Sitemap: https://mjworkspace.com/sitemap.xml
Sitemap: https://mjworkspace.com/authenticallyyou/sitemap.xml
Sitemap: https://mjworkspace.com/cars/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT, "robots.txt"), txt);
}

function main() {
  const data = loadData();
  cleanGenerated();

  const pages = [];
  writeFile(path.join(COACH, "index.html"), homePage(data));
  pages.push("/coach/");
  writeFile(path.join(COACH, "about", "index.html"), aboutPage());
  pages.push("/coach/about/");
  writeFile(path.join(COACH, "privacy", "index.html"), privacyPage());
  pages.push("/coach/privacy/");
  writeFile(path.join(COACH, "favorites", "index.html"), favoritesPage());
  pages.push("/coach/favorites/");

  const sports = data.sports.concat([data.general]);
  for (const sport of sports) {
    writeFile(path.join(COACH, sport.id, "index.html"), sportPage(data, sport));
    pages.push(sportPath(sport.id));
    for (const group of data.ageGroups) {
      writeFile(path.join(COACH, sport.id, group.id, "index.html"), sportPage(data, sport, group));
      pages.push(sportPath(sport.id, group.id));
    }
    for (const drill of sport.drills) {
      writeFile(path.join(COACH, sport.id, "drills", drill.slug, "index.html"), drillPage(data, sport, drill));
      pages.push(drillPath(sport, drill));
    }
  }

  const coachUrls = collectCoachUrls(data);
  writeSitemap(coachUrls);
  writeRobots();

  const drillCount = data.sports.reduce((n, s) => n + s.drills.length, 0);
  console.log(`Wrote ${pages.length} coach pages`);
  console.log(`Sports: ${data.sports.length}; sport drills: ${drillCount}; general drills: ${data.general.drills.length}`);
  console.log(`Sitemap URLs: ${coachUrls.length} coach + hub pages`);
}

main();
