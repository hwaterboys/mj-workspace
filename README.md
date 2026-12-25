# MJ Workspace

Personal project hub for Michael Jones. The homepage is a grid of icon tiles:

- **Projects in progress** open a preview slot on this site, for example `/authenticallyyou`.
- **Live websites** open the existing domains in a new tab.

This repository is the GitHub Pages source for [mjworkspace.com](https://mjworkspace.com). Pages publishes the `main` branch root.

## GitHub Pages

The site is static. GitHub Pages serves files from the repository root:

- `CNAME` sets the custom domain to `mjworkspace.com`
- `.nojekyll` keeps GitHub from running Jekyll, so folders such as `authenticallyyou/_redirects` stay intact
- prerendered Authentically You routes are real `index.html` files, for example `/authenticallyyou/color/`
- `404.html` lowercases mixed-case project paths such as `/AuthenticallyYou`, sends `/fivedollartable/` to `/5mealplanner/`, and boots the Authentically You SPA shell for unknown client routes
- Authentically You model files live in `authenticallyyou/models/`

Until DNS for `mjworkspace.com` points at GitHub Pages, the project URL is `https://hwaterboys.github.io/mj-workspace/`. The site uses root-absolute paths (`/styles.css`, `/authenticallyyou/`), so it is meant to be opened on the custom domain.

### DNS at GoDaddy

After GitHub Pages is enabled and the custom domain is saved:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `hwaterboys.github.io` |

Optional IPv6 AAAA records for `@`:

- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

Point the `www` CNAME at `hwaterboys.github.io`, not at the repository name. Remove any GoDaddy parking or default A records first.

## Run locally

```bash
npm start
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173).

`npm start` still provides the original Node server: trailing-slash redirects, mixed-case project redirects, and SPA fallback. GitHub Pages uses the static files plus `404.html` instead.

Project paths are case-insensitive. `/AuthenticallyYou` redirects to `/authenticallyyou/`. Asset filenames inside a project keep their original capitalization, which matters for hashed Vite files.

```bash
npm run check
```

## Project layout

| Path | Role |
| --- | --- |
| `projects.json` | Single config for every tile: name, slug, icon, status, external URL |
| `index.html` | Homepage generated from `projects.json` |
| `/<slug>/` | One folder per in-progress project. This is the slot for that site |
| `apps/bestdeals-src/` | Best Deals Next.js source. Rebuild with `npm run export:hub` in that folder |
| `icons/` | SVG icons used by the homepage tiles |
| `generate.js` | Rebuilds the homepage and creates a placeholder when a new project folder is missing |
| `server.js` | Local static server with project-path redirects, SPA fallback, and streamed large files |
| `404.html` | GitHub Pages fallback for mixed-case paths and Authentically You client routes |
| `CNAME` | Custom domain for GitHub Pages |

`projects.json` is the source of truth. After you edit it, run:

```bash
npm run generate
```

That rewrites `index.html`. It also creates a placeholder page in a new project folder. If a folder already contains a finished site, generate leaves that site alone.

## Add a project

1. Add an icon file in `icons/`, for example `icons/newproject.svg`.
2. Add an entry to the `projects` list in `projects.json`:

```json
{
  "name": "New Project",
  "slug": "newproject",
  "icon": "icons/newproject.svg",
  "status": "preview",
  "externalUrl": null,
  "summary": "One sentence about the project."
}
```

Rules for `slug`:

- lowercase letters and numbers only
- no spaces
- this becomes the path, so `newproject` is served at `/newproject`

3. Run `npm run generate`.
4. Confirm the new tile on the homepage and open `/newproject`.

To add a live website instead, put the same kind of entry in `liveSites` and set `externalUrl` to the full `https://` address. Live tiles do not need a folder.

## Drop a finished site into its slot

Each in-progress project owns one folder named after its slug. Authentically You belongs here:

```text
authenticallyyou/
  index.html
  assets/
  models/
```

Copy the **contents** of the finished site into that folder. Do not nest the export one level deeper, such as `authenticallyyou/dist/index.html`.

To replace the placeholder:

1. Leave the folder name unchanged. The homepage tile already links to `/authenticallyyou/`.
2. Delete the placeholder files in that folder, or replace the whole folder contents.
3. Copy the finished site into the folder. The site can be plain HTML/CSS/JS, or a prebuilt static export such as Vite + React.
4. Make sure the folder still has an `index.html`. That file is what `/authenticallyyou/` serves.
5. If the export was built with a base path, that base must be `/authenticallyyou/`.
6. Use relative asset paths inside the project (`./styles.css`, `images/hero.jpg`) or paths rooted at the project (`/authenticallyyou/assets/...`). Root paths such as `/styles.css` or `/assets/...` belong to the hub, not the project.
7. Keep a way back to the hub if you want one, for example a link to `/`.
8. Run `npm start` and open `/authenticallyyou/`.

A dropped static export is served as-is:

- `/authenticallyyou/` serves `authenticallyyou/index.html`
- a prerendered route such as `/authenticallyyou/color/` serves `authenticallyyou/color/index.html` when that file exists
- any other extensionless path under `/authenticallyyou/` falls back to the SPA shell
- missing files with an extension, such as a `.js` or `.onnx` file, return 404
- large model files are stored as real files under `/authenticallyyou/models/`

Constraints:

- `index.html` is required at the root of the slot folder
- no server or API is needed for a static export
- each file pushed to this repository must stay under GitHub's 100 MiB file limit
- hashed asset names are case-sensitive and are served exactly as they appear on disk

`generate.js` will not overwrite a project `index.html` unless that file is still the generated placeholder.

## Rebuild SubScope

SubScope lives in `/subscriptionhiketracker`. Source and rebuild steps are in `_src/subscope/README.md`.

```bash
cd _src/subscope
npm install
npm run build
rm -rf ../../subscriptionhiketracker
mkdir -p ../../subscriptionhiketracker
cp -a out/. ../../subscriptionhiketracker/
```

When a project later moves to its own domain, you can change its config entry from `projects` to `liveSites` and set `externalUrl`. Then run `npm run generate`.

## Current projects

In progress:

- `Five-Dollar Table / $5 Meal Planner` → `/5mealplanner` (alias `/fivedollartable/` redirects here)
- `Coach` → `/coach`
- `Travel Website` → `/travel`
- `Best Deals` → `/bestdeals` (static export of the Best Deals site)
- `Cars Website` → `/cars`
- `Your History` → `/yourhistory`
- `Dating Information Website` → `/datinginfo`
- `SubScope` (Subscription Hike Tracker) → `/subscriptionhiketracker`
- `Authentically You` → `/authenticallyyou`
- `Between the Lies` → `/betweenthelies`

Live:

- United We Stand Books → https://unitedwestandbooks.com
- Always Near Respite Care → https://alwaysnearcare.com
- Advocate Consulting → https://advconslt.com
