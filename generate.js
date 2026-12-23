#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "projects.json"), "utf8"));

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tile(item, kind) {
  const href = kind === "live" ? item.externalUrl : `/${item.slug}/`;
  const external = kind === "live";
  const attrs = external
    ? ` href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"`
    : ` href="${escapeHtml(href)}"`;
  const liveBadge = external || item.status === "live";
  const badge = liveBadge ? "Live site" : "Preview";
  const hint = external ? "Opens in a new tab" : `Opens /${item.slug}/`;

  return `        <a class="tile"${attrs}>
          <span class="tile-icon" aria-hidden="true">
            <img src="${escapeHtml(item.icon)}" alt="" width="72" height="72">
          </span>
          <span class="tile-copy">
            <span class="tile-name">${escapeHtml(item.name)}</span>
            <span class="tile-summary">${escapeHtml(item.summary || "")}</span>
            <span class="tile-meta">
              <span class="badge badge-${liveBadge ? "live" : "preview"}">${badge}</span>
              <span class="tile-hint">${escapeHtml(hint)}</span>
            </span>
          </span>
        </a>`;
}

function homepage() {
  const projects = config.projects.map((item) => tile(item, "preview")).join("\n");
  const live = config.liveSites.map((item) => tile(item, "live")).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(config.brand)}</title>
  <meta name="description" content="${escapeHtml(config.tagline)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,650&family=Source+Sans+3:wght@400;560;650&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <a class="skip" href="#projects">Skip to projects</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="" width="36" height="36">
        <span>${escapeHtml(config.brand)}</span>
      </a>
      <p class="owner">${escapeHtml(config.owner)}</p>
    </div>
  </header>

  <main>
    <section class="hero wrap">
      <p class="eyebrow">Project hub</p>
      <h1>${escapeHtml(config.brand)}</h1>
      <p class="lede">${escapeHtml(config.tagline)}</p>
    </section>

    <section class="wrap section" id="projects" aria-labelledby="projects-heading">
      <div class="section-head">
        <h2 id="projects-heading">Projects in progress</h2>
        <p>Each icon opens a preview slot. These sites will move to their own domains later.</p>
      </div>
      <div class="grid">
${projects}
      </div>
    </section>

    <section class="wrap section" id="live" aria-labelledby="live-heading">
      <div class="section-head">
        <h2 id="live-heading">Live websites</h2>
        <p>These sites already have their own domains. Each icon opens the live site in a new tab.</p>
      </div>
      <div class="grid">
${live}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap footer-inner">
      <p>${escapeHtml(config.brand)}</p>
      <p>Built for ${escapeHtml(config.owner)}</p>
    </div>
  </footer>
</body>
</html>
`;
}

function placeholder(project) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(project.name)} · ${escapeHtml(config.brand)}</title>
  <meta name="description" content="Preview coming soon for ${escapeHtml(project.name)}.">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,650&family=Source+Sans+3:wght@400;560;650&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/placeholder.css">
</head>
<body class="placeholder-body">
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="" width="36" height="36">
        <span>${escapeHtml(config.brand)}</span>
      </a>
      <a class="back-link" href="/">Back to workspace</a>
    </div>
  </header>

  <main class="placeholder-main wrap">
    <img class="placeholder-icon" src="/${escapeHtml(project.icon)}" alt="" width="96" height="96">
    <p class="eyebrow">Preview slot · /${escapeHtml(project.slug)}/</p>
    <h1>${escapeHtml(project.name)}</h1>
    <p class="lede">Preview coming soon. The ${escapeHtml(project.name)} website will appear here.</p>
    <a class="button" href="/">Back to workspace</a>
  </main>
</body>
</html>
`;
}

function ensurePlaceholder(project) {
  const dir = path.join(ROOT, project.slug);
  const indexPath = path.join(dir, "index.html");
  fs.mkdirSync(dir, { recursive: true });

  if (!fs.existsSync(indexPath)) {
    fs.writeFileSync(indexPath, placeholder(project));
    console.log(`Created placeholder for /${project.slug}`);
    return;
  }

  const current = fs.readFileSync(indexPath, "utf8");
  if (current.includes("Preview coming soon") && current.includes("placeholder-body")) {
    fs.writeFileSync(indexPath, placeholder(project));
    console.log(`Updated placeholder for /${project.slug}`);
  } else {
    console.log(`Left existing site in place for /${project.slug}`);
  }
}

for (const project of config.projects) {
  if (!/^[a-z0-9]+$/.test(project.slug)) {
    throw new Error(`Slug must be lowercase letters and numbers: ${project.slug}`);
  }
  ensurePlaceholder(project);
}

fs.writeFileSync(path.join(ROOT, "index.html"), homepage());
console.log("Wrote index.html");
