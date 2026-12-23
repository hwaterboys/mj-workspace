/* Coach: At-Home Sports Drills — progressive enhancement over prerendered pages */
(function () {
  "use strict";

  var DATA = window.COACH_DATA;
  if (!DATA) { document.body.insertAdjacentHTML("afterbegin", "<p style='padding:1rem;background:#fee'>Drill data failed to load (/coach/data/drills.js).</p>"); return; }

  var BASE = "/coach";
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function slugify(name) {
    return String(name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  /* ---------- Legacy hash links ---------- */
  function redirectLegacyHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h) return false;
    if (h === "favorites") { location.replace(BASE + "/favorites/"); return true; }
    var p = {};
    h.split("&").forEach(function (kv) {
      var a = kv.split("=");
      if (a[0]) p[a[0]] = decodeURIComponent(a[1] || "");
    });
    if (!p.sport && h.indexOf("sport=") < 0) return false;
    if (p.sport) {
      if (p.sport.indexOf("other:") === 0) {
        location.replace(BASE + "/?sport=" + encodeURIComponent(p.sport.slice(6) || "that sport") + (p.age ? "&age=" + encodeURIComponent(p.age) : ""));
        return true;
      }
      var dest = BASE + "/" + encodeURIComponent(p.sport) + "/";
      if (p.age && p.age !== "all") dest += encodeURIComponent(p.age) + "/";
      location.replace(dest);
      return true;
    }
    return false;
  }
  if (redirectLegacyHash()) return;

  /* ---------- Indexes ---------- */
  var SPORTS = DATA.sports;
  var byId = {};
  var allDrills = {};
  var slugToDrill = {};
  function indexSport(s) {
    byId[s.id] = s;
    s.drills.forEach(function (d) {
      d.slug = d.slug || slugify(d.name);
      allDrills[d.id] = { drill: d, sport: s };
      slugToDrill[s.id + "/" + d.slug] = { drill: d, sport: s };
    });
  }
  SPORTS.concat([DATA.general]).forEach(indexSport);
  DATA.warmups.concat(DATA.cooldowns).forEach(function (d) { d.slug = d.slug || slugify(d.name); });

  var searchIndex = [];
  SPORTS.forEach(function (s) {
    searchIndex.push({ key: norm(s.name), sport: s, label: null });
    searchIndex.push({ key: norm(s.id), sport: s, label: null });
    (s.aliases || []).forEach(function (a) { searchIndex.push({ key: norm(a), sport: s, label: a }); });
  });

  var PALETTE = [["#1d4ed8", "#e6efff"], ["#9a3412", "#ffece3"], ["#166534", "#e2f7ea"], ["#6d28d9", "#f1e8fd"], ["#9d174d", "#fde6f1"], ["#0f766e", "#e0f5f7"]];
  function catColor(sport, cat) {
    var i = Math.max(0, (sport.categories || []).indexOf(cat));
    return PALETTE[i % PALETTE.length];
  }
  var SPACE_LABEL = { indoor: "Indoor", backyard: "Backyard", driveway: "Driveway" };
  var EQUIP_LABEL = { none: "No equipment", household: "Household items", gear: "Basic sports gear" };
  var AGE_IDS = DATA.ageGroups.map(function (g) { return g.id; });

  /* ---------- Storage (favorites) ---------- */
  var FAV_KEY = "coach-at-home-favorites";
  var LEGACY_FAV_KEY = "homecourt-coach-favorites";
  var memFavs = [];
  function loadFavs() {
    try {
      var raw = localStorage.getItem(FAV_KEY);
      if (raw == null) raw = localStorage.getItem(LEGACY_FAV_KEY);
      var v = JSON.parse(raw || "[]");
      return Array.isArray(v) ? v.filter(function (id) { return allDrills[id] || isShared(id); }) : [];
    } catch (e) { return memFavs.slice(); }
  }
  function saveFavs(list) { memFavs = list.slice(); try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable */ } }
  function isShared(id) { return DATA.warmups.concat(DATA.cooldowns).some(function (d) { return d.id === id; }); }
  var favs = loadFavs();

  /* ---------- Path ---------- */
  function parsePath() {
    var path = (location.pathname || "/").replace(/\/+$/, "") || "/";
    var parts = path.split("/").filter(Boolean);
    if (parts[0] !== "coach") return { page: document.body.getAttribute("data-page") || "home" };
    if (parts.length === 1) return { page: "home" };
    if (parts[1] === "about") return { page: "about" };
    if (parts[1] === "privacy") return { page: "privacy" };
    if (parts[1] === "favorites") return { page: "favorites" };
    if (parts[1] === "general") {
      if (parts[2] === "drills" && parts[3]) return { page: "drill", sportId: "general", slug: parts[3] };
      if (parts[2] && AGE_IDS.indexOf(parts[2]) >= 0) return { page: "age", sportId: "general", group: parts[2] };
      return { page: "sport", sportId: "general" };
    }
    if (byId[parts[1]]) {
      if (parts[2] === "drills" && parts[3]) return { page: "drill", sportId: parts[1], slug: parts[3] };
      if (parts[2] && AGE_IDS.indexOf(parts[2]) >= 0) return { page: "age", sportId: parts[1], group: parts[2] };
      return { page: "sport", sportId: parts[1] };
    }
    return { page: document.body.getAttribute("data-page") || "home" };
  }

  function sportPath(sportId, group) {
    var path = BASE + "/" + sportId + "/";
    if (group && group !== "all") path += group + "/";
    return path;
  }
  function drillPath(sport, drill) {
    return BASE + "/" + sport.id + "/drills/" + (drill.slug || slugify(drill.name)) + "/";
  }

  /* ---------- State ---------- */
  var route = parsePath();
  var state = {
    view: "home",
    sportId: route.sportId && route.sportId !== "general" ? route.sportId : null,
    unknownName: "",
    group: route.group || "all",
    filters: { category: "", equip: "", space: "", duration: "" },
    plan: null
  };
  if (route.sportId === "general") { state.sportId = null; state.unknownName = "that sport"; }
  if (route.page === "sport" || route.page === "age" || route.page === "drill") state.view = "results";
  if (route.page === "favorites") state.view = "favorites";

  var params = new URLSearchParams(location.search);
  if (route.page === "home" && params.get("sport")) {
    state.unknownName = params.get("sport");
    state.sportId = null;
    if (params.get("age") && (params.get("age") === "all" || groupById(params.get("age")))) state.group = params.get("age");
    state.view = "results";
  }

  /* ---------- Matching ---------- */
  function findSport(q) {
    var n = norm(q);
    if (!n) return null;
    var exact = searchIndex.filter(function (e) { return e.key === n; })[0];
    if (exact) return exact.sport;
    var starts = searchIndex.filter(function (e) { return e.key.indexOf(n) === 0; });
    if (starts.length && n.length >= 3) return starts[0].sport;
    var partial = searchIndex.filter(function (e) { return n.length >= 4 && e.key.indexOf(n) >= 0; });
    if (partial.length) return partial[0].sport;
    var GENERIC = ["youth", "kids", "kid", "junior", "jr", "little", "travel", "club", "high", "school", "middle", "rec", "drills", "drill", "practice", "training", "girls", "boys", "mens", "womens", "my", "son", "daughter", "for", "at", "home"];
    var hit = null;
    searchIndex.forEach(function (e) {
      if (hit || e.key.length < 4) return;
      var i = (" " + n + " ").indexOf(" " + e.key + " ");
      if (i < 0) return;
      var rest = (n.slice(0, i) + " " + n.slice(i + e.key.length)).split(" ").filter(Boolean);
      if (rest.every(function (w) { return GENERIC.indexOf(w) >= 0; })) hit = e.sport;
    });
    return hit;
  }
  function suggestions(q) {
    var n = norm(q), seen = {}, out = [];
    searchIndex.forEach(function (e) {
      if (seen[e.sport.id]) return;
      if (!n || e.key.indexOf(n) === 0 || (n.length >= 2 && e.key.indexOf(n) >= 0)) { seen[e.sport.id] = 1; out.push(e); }
    });
    return out.slice(0, 8);
  }
  function groupForAge(age) {
    age = Number(age);
    if (!isFinite(age) || age <= 0) return null;
    if (age < 5) return "5-7";
    for (var i = 0; i < DATA.ageGroups.length; i++) { var g = DATA.ageGroups[i]; if (age >= g.min && age <= g.max) return g.id; }
    return "adult";
  }
  function groupById(id) { return DATA.ageGroups.filter(function (g) { return g.id === id; })[0] || null; }
  function fitsAge(d, gid) { var g = groupById(gid); return !g || (d.ages[0] <= g.max && d.ages[1] >= g.min); }
  function fitsFilters(d, f) {
    if (f.category && d.category !== f.category) return false;
    if (f.equip === "none" && d.equip !== "none") return false;
    if (f.equip === "household" && d.equip === "gear") return false;
    if (f.equip === "gear" && d.equip !== "gear") return false;
    if (f.space === "indoor" && d.space.indexOf("indoor") < 0) return false;
    if (f.space === "outdoor" && !(d.space.indexOf("backyard") >= 0 || d.space.indexOf("driveway") >= 0)) return false;
    if (f.duration === "short" && d.minutes > 5) return false;
    if (f.duration === "medium" && (d.minutes < 6 || d.minutes > 8)) return false;
    if (f.duration === "long" && d.minutes < 9) return false;
    return true;
  }
  function currentSport() { return state.sportId ? byId[state.sportId] : (state.unknownName ? DATA.general : null); }
  function currentDrills() {
    var s = currentSport(); if (!s) return [];
    return s.drills.filter(function (d) { return fitsAge(d, state.group) && fitsFilters(d, state.filters); });
  }
  function ageText(d) { return d.ages[1] >= 99 ? d.ages[0] + "+" : d.ages[0] + "–" + d.ages[1]; }

  /* ---------- Rendering: hero controls ---------- */
  function renderAgeChips() {
    var wrap = $("#ageGroups");
    if (!wrap) return;
    if (!wrap.children.length) {
      wrap.innerHTML = DATA.ageGroups.map(function (g) {
        return '<button type="button" class="age-chip" role="radio" aria-checked="false" data-group="' + g.id + '">' + esc(g.id === "adult" ? "Adult" : g.id) + "</button>";
      }).join("");
    }
    var fAge = $("#fAge");
    if (fAge && fAge.options.length < 2) {
      DATA.ageGroups.forEach(function (g) { var o = document.createElement("option"); o.value = g.id; o.textContent = g.label; fAge.appendChild(o); });
    }
  }
  function syncAgeChips() {
    $$(".age-chip").forEach(function (b) {
      var on = b.getAttribute("data-group") === state.group;
      b.setAttribute("aria-checked", on ? "true" : "false");
      if (b.tagName === "BUTTON") b.tabIndex = on || (state.group === "all" && b === $(".age-chip")) ? 0 : -1;
    });
    if ($("#fAge")) $("#fAge").value = state.group;
  }
  function renderTiles() {
    var wrap = $("#sportTiles");
    if (!wrap || wrap.children.length) return;
    wrap.innerHTML = SPORTS.map(function (s, i) {
      return '<a class="sport-tile" href="' + sportPath(s.id) + '" data-sport="' + s.id + '" style="--tile:' + PALETTE[i % PALETTE.length][1] + '">' +
        '<span class="tile-emoji" aria-hidden="true">' + s.emoji + '</span><span class="tile-name">' + esc(s.name) + '</span>' +
        '<span class="tile-count">' + s.drills.length + " drills</span></a>";
    }).join("");
  }

  /* ---------- Combobox ---------- */
  var activeIdx = -1;
  function openList(q) {
    var list = $("#sportList"), items = suggestions(q);
    if (!list) return;
    activeIdx = -1;
    if (!items.length) { closeList(); return; }
    list.innerHTML = items.map(function (e, i) {
      return '<li role="option" id="opt-' + i + '" data-sport="' + e.sport.id + '" aria-selected="false"><span aria-hidden="true">' + e.sport.emoji + "</span>" + esc(e.sport.name) +
        (e.label ? '<span class="alias">' + esc(e.label) + "</span>" : "") + "</li>";
    }).join("");
    list.hidden = false;
    $("#sportInput").setAttribute("aria-expanded", "true");
  }
  function closeList() { if (!$("#sportList")) return; $("#sportList").hidden = true; $("#sportInput").setAttribute("aria-expanded", "false"); $("#sportInput").removeAttribute("aria-activedescendant"); activeIdx = -1; }
  function moveActive(dir) {
    var opts = $$("#sportList li"); if (!opts.length) return;
    activeIdx = (activeIdx + dir + opts.length) % opts.length;
    opts.forEach(function (o, i) { o.setAttribute("aria-selected", i === activeIdx ? "true" : "false"); });
    $("#sportInput").setAttribute("aria-activedescendant", opts[activeIdx].id);
    opts[activeIdx].scrollIntoView({ block: "nearest" });
  }
  function chooseOption(li) { var s = byId[li.getAttribute("data-sport")]; $("#sportInput").value = s.name; closeList(); }

  /* ---------- Drill card ---------- */
  function drillCard(d, sport, opts) {
    opts = opts || {};
    var c = catColor(sport, d.category), isFav = favs.indexOf(d.id) >= 0;
    var list = function (arr, tag) { return "<" + tag + ">" + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</" + tag + ">"; };
    var href = drillPath(sport, d);
    return '<article class="drill-card" id="card-' + d.id + '" data-id="' + d.id + '" style="--cat:' + c[0] + ";--cat-bg:" + c[1] + '" aria-labelledby="t-' + d.id + '">' +
      '<div class="drill-top"><div class="drill-tags">' +
        (opts.showSport ? '<span class="tag tag-sport">' + sport.emoji + " " + esc(sport.name) + "</span>" : "") +
        '<span class="tag tag-cat">' + esc(d.category) + '</span><span class="tag tag-' + d.difficulty + '">' + esc(d.difficulty) + "</span></div>" +
        '<h3 class="drill-name" id="t-' + d.id + '"><a href="' + href + '">' + esc(d.name) + "</a></h3>" +
        '<dl class="meta">' +
          "<div><dt>Ages</dt><dd>" + ageText(d) + "</dd></div>" +
          "<div><dt>Time</dt><dd>~" + d.minutes + " min</dd></div>" +
          "<div><dt>Space</dt><dd>" + d.space.map(function (s) { return SPACE_LABEL[s]; }).join(", ") + "</dd></div>" +
          "<div><dt>Gear</dt><dd>" + EQUIP_LABEL[d.equip] + "</dd></div>" +
          '<div class="full"><dt>Need</dt><dd>' + esc(d.equipment.join(", ")) + "</dd></div>" +
          '<div class="full"><dt>Reps</dt><dd>' + esc(d.reps) + "</dd></div>" +
        "</dl></div>" +
      "<details" + (opts.open ? " open" : "") + "><summary>How to do it</summary><div class=\"drill-body\">" +
        "<h4>Steps</h4>" + list(d.steps, "ol") +
        "<h4>Coaching tips</h4>" + list(d.tips, "ul") +
        "<h4>Common mistakes</h4>" + list(d.mistakes, "ul") +
        '<div class="safety-box"><h4>Safety</h4><p style="margin:0">' + esc(d.safety) + "</p></div>" +
        '<div class="progress-box"><h4>Level up</h4><p style="margin:0">' + esc(d.progress) + "</p></div>" +
      "</div></details>" +
      '<div class="drill-actions">' +
        '<button type="button" class="btn btn-ghost btn-sm fav-btn" data-fav="' + d.id + '" aria-pressed="' + isFav + '" aria-label="' + (isFav ? "Remove " : "Save ") + esc(d.name) + (isFav ? " from" : " to") + ' favorites">' + (isFav ? "★ Saved" : "☆ Save") + "</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-print="' + d.id + '" aria-label="Print ' + esc(d.name) + '">🖨 Print</button>' +
        '<a class="btn btn-ghost btn-sm" href="' + href + '">View drill</a>' +
      "</div></article>";
  }

  function safetyHtml(sport) {
    if (!sport.notice) return "";
    var extra = "";
    if (sport.id === "baseball") extra = ' Read the official guidance at <a href="https://www.mlb.com/pitch-smart" rel="noopener noreferrer">MLB Pitch Smart</a>.';
    return "<strong>Safety first</strong>" + esc(sport.notice) + extra;
  }

  /* ---------- Results ---------- */
  function renderResults() {
    var sport = currentSport();
    if (!sport || !$("#results")) return;
    var unknown = !state.sportId;
    var g = groupById(state.group);
    $("#results").hidden = false;
    if ($("#resultsEyebrow")) $("#resultsEyebrow").textContent = g ? g.label : "All ages";
    if ($("#resultsTitle")) $("#resultsTitle").innerHTML = '<span aria-hidden="true">' + sport.emoji + "</span> " + esc(unknown ? "General athletic drills" : sport.name + " drills");

    var notice = $("#unknownNotice");
    if (notice) {
      if (unknown) {
        notice.hidden = false;
        notice.innerHTML = "<strong>We don't have a " + esc(state.unknownName) + " library yet — but you can still train!</strong>" +
          "These general athletic drills build agility, balance, core strength, and conditioning that help in almost every sport. " +
          "Or pick one of the sports below for sport-specific drills.";
      } else notice.hidden = true;
    }
    var sn = $("#safetyNotice");
    if (sn) {
      if (sport.notice) { sn.hidden = false; sn.innerHTML = safetyHtml(sport); } else sn.hidden = true;
    }

    var fc = $("#fCategory"), prev = state.filters.category;
    if (fc) {
      fc.innerHTML = '<option value="">All skills</option>' + sport.categories.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + "</option>"; }).join("");
      if (sport.categories.indexOf(prev) < 0) state.filters.category = "";
      fc.value = state.filters.category;
    }
    if ($("#fEquip")) $("#fEquip").value = state.filters.equip;
    if ($("#fSpace")) $("#fSpace").value = state.filters.space;
    if ($("#fDuration")) $("#fDuration").value = state.filters.duration;
    syncAgeChips();

    var drills = currentDrills();
    var total = sport.drills.filter(function (d) { return fitsAge(d, state.group); }).length;
    if ($("#resultsCount")) $("#resultsCount").textContent = drills.length + (drills.length === 1 ? " drill" : " drills") + (drills.length !== total ? " (of " + total + " for this age)" : "") + " you can do at home";
    if ($("#drillGrid") && route.page !== "drill") $("#drillGrid").innerHTML = drills.map(function (d) { return drillCard(d, sport); }).join("");
    if ($("#emptyMsg")) $("#emptyMsg").hidden = drills.length > 0;
    if ($("#buildPracticeBtn")) $("#buildPracticeBtn").disabled = drills.length === 0;

    $$(".sport-tile").forEach(function (t) { t.setAttribute("aria-pressed", t.getAttribute("data-sport") === state.sportId ? "true" : "false"); });
  }

  /* ---------- Practice builder ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickShared(list) {
    var f = state.filters;
    var ok = list.filter(function (d) {
      if (!fitsAge(d, state.group)) return false;
      if (f.space === "indoor" && d.space.indexOf("indoor") < 0) return false;
      if (f.space === "outdoor" && d.space.indexOf("indoor") >= 0 && d.space.length === 1) return false;
      return true;
    });
    if (!ok.length) ok = list;
    return shuffle(ok)[0];
  }
  function buildPlan() {
    var drills = currentDrills();
    if (!drills.length) { toast("No drills match these filters — reset them to build a practice."); return; }
    var pool = shuffle(drills), chosen = [], usedCats = {};
    pool.forEach(function (d) { if (chosen.length < 3 && !usedCats[d.category]) { chosen.push(d); usedCats[d.category] = 1; } });
    pool.forEach(function (d) { if (chosen.length < 3 && chosen.indexOf(d) < 0) chosen.push(d); });
    var splits = { 1: [13], 2: [7, 6], 3: [5, 4, 4] }[chosen.length];
    chosen.sort(function (a, b) { return b.minutes - a.minutes; });
    var blocks = [{ kind: "warmup", minutes: 4, drill: pickShared(DATA.warmups) }];
    chosen.forEach(function (d, i) { blocks.push({ kind: "skill", minutes: splits[i], drill: d }); });
    blocks.push({ kind: "cooldown", minutes: 3, drill: pickShared(DATA.cooldowns) });
    state.plan = blocks;
    renderPlan();
    var el = $("#practicePlan"); el.scrollIntoView({ behavior: "smooth", block: "start" }); el.focus({ preventScroll: true });
  }
  function renderPlan() {
    var el = $("#practicePlan"), blocks = state.plan;
    if (!el) return;
    if (!blocks) { el.hidden = true; el.innerHTML = ""; return; }
    var sport = currentSport(), g = groupById(state.group), total = 0, t = 0;
    blocks.forEach(function (b) { total += b.minutes; });
    var label = { warmup: "Warm-up", skill: "Skill", cooldown: "Cool-down" };
    el.innerHTML =
      '<div class="practice-head"><div><p class="eyebrow">Your home practice</p>' +
      '<h3 id="practiceTitle">' + sport.emoji + " " + total + "-minute " + esc(state.sportId ? sport.name : "athletic") + " practice</h3>" +
      '<p class="practice-sub">' + esc(g ? g.label : "All ages") + " · " + (blocks.length - 2) + " skill drill" + (blocks.length - 2 === 1 ? "" : "s") + " · built from your current filters</p></div>" +
      '<div class="practice-actions"><button type="button" class="btn btn-accent btn-sm" id="reshuffleBtn">🔀 Shuffle</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="printPlanBtn">🖨 Print plan</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="closePlanBtn" aria-label="Close practice plan">✕ Close</button></div></div>' +
      '<div class="timebar" aria-hidden="true">' + blocks.map(function (b) { return '<span class="seg-' + b.kind + '" style="width:' + (b.minutes / total * 100) + '%"></span>'; }).join("") + "</div>" +
      '<ol class="plan-list">' + blocks.map(function (b) {
        var start = t; t += b.minutes;
        return '<li class="plan-item"><div class="plan-time ' + b.kind + '"><small>' + label[b.kind] + "</small>" + b.minutes + " min</div><div>" +
          "<h4>" + esc(b.drill.name) + "</h4>" +
          "<p>" + start + ":00–" + t + ":00 · " + esc(b.drill.category) + " · " + esc(b.drill.reps) + "</p>" +
          "<details><summary>Steps</summary><ol>" + b.drill.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
          '<p style="margin-top:.4rem"><strong>Safety:</strong> ' + esc(b.drill.safety) + "</p></details></div></li>";
      }).join("") + "</ol>" +
      '<p class="plan-note">Tip: use a phone timer for each block. Quality reps beat rushed reps — it\'s fine to stop a drill early and move on.' +
      (blocks.length === 3 ? " Only one drill matched your filters, so it fills the whole skill block — loosen the filters for more variety." : "") + "</p>";
    el.hidden = false;
  }

  /* ---------- Favorites view ---------- */
  function findAny(id) {
    if (allDrills[id]) return allDrills[id];
    var d = DATA.warmups.concat(DATA.cooldowns).filter(function (x) { return x.id === id; })[0];
    return d ? { drill: d, sport: DATA.general } : null;
  }
  function renderFavorites() {
    if (!$("#favGrid")) return;
    var items = favs.map(findAny).filter(Boolean);
    if ($("#favSub")) $("#favSub").textContent = items.length ? items.length + " saved drill" + (items.length === 1 ? "" : "s") : "";
    $("#favGrid").innerHTML = items.length ? items.map(function (x) { return drillCard(x.drill, x.sport, { showSport: true }); }).join("")
      : '<p class="empty" style="grid-column:1/-1">No favorites yet. Tap <strong>☆ Save</strong> on any drill to keep it here (saved in this browser).</p>';
    if ($("#printFavBtn")) $("#printFavBtn").disabled = !items.length;
  }
  function updateFavCount() { if ($("#favCount")) $("#favCount").textContent = favs.length; }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i >= 0) favs.splice(i, 1); else favs.push(id);
    saveFavs(favs); updateFavCount();
    var on = favs.indexOf(id) >= 0, name = (findAny(id) || { drill: { name: "Drill" } }).drill.name;
    $$('[data-fav="' + id + '"]').forEach(function (b) {
      b.setAttribute("aria-pressed", on); b.textContent = on ? "★ Saved" : "☆ Save";
      b.setAttribute("aria-label", (on ? "Remove " : "Save ") + name + (on ? " from" : " to") + " favorites");
    });
    toast(on ? "Saved to favorites" : "Removed from favorites");
    if (state.view === "favorites") renderFavorites();
  }

  /* ---------- Views ---------- */
  function show(view) {
    state.view = view;
    if ($("#results")) $("#results").hidden = view !== "results";
    if ($("#favorites")) $("#favorites").hidden = view !== "favorites";
    if ($("#favNavBtn")) $("#favNavBtn").setAttribute("aria-current", view === "favorites" ? "page" : "false");
    if (view === "favorites") renderFavorites();
    if (view === "results") renderResults();
  }
  function goSport(sportId, group, unknownName) {
    if (unknownName) {
      location.href = BASE + "/?sport=" + encodeURIComponent(unknownName) + (group && group !== "all" ? "&age=" + encodeURIComponent(group) : "");
      return;
    }
    location.href = sportPath(sportId, group);
  }

  /* ---------- Printing ---------- */
  function doPrint(cls, prep) {
    var undo = prep ? prep() : null;
    document.body.classList.add(cls);
    var done = function () { document.body.classList.remove(cls); if (undo) undo(); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
    setTimeout(done, 1500);
  }
  function openAll(root) {
    var closed = $$("details:not([open])", root);
    closed.forEach(function (d) { d.open = true; });
    return function () { closed.forEach(function (d) { d.open = false; }); };
  }
  function printDrill(id, btn) {
    var card = btn.closest(".drill-card") || document;
    doPrint("print-one", function () { if (card.classList) card.classList.add("print-target"); var u = openAll(card); return function () { if (card.classList) card.classList.remove("print-target"); u(); }; });
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg) { var t = $("#toast"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200); }

  /* ---------- Events ---------- */
  function bind() {
    var input = $("#sportInput");
    if (input) {
      input.addEventListener("input", function () { openList(input.value); });
      input.addEventListener("focus", function () { openList(input.value); });
      input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); if ($("#sportList").hidden) openList(input.value); moveActive(1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); moveActive(-1); }
        else if (e.key === "Enter" && activeIdx >= 0) { e.preventDefault(); chooseOption($$("#sportList li")[activeIdx]); }
        else if (e.key === "Escape") closeList();
      });
    }
    if ($("#sportList")) $("#sportList").addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (li) { e.preventDefault(); chooseOption(li); } });
    document.addEventListener("click", function (e) { if (!e.target.closest("#sportCombo")) closeList(); });

    if ($("#ageGroups")) {
      $("#ageGroups").addEventListener("click", function (e) {
        var b = e.target.closest(".age-chip"); if (!b) return;
        if (b.tagName === "A" && (state.sportId || route.page === "sport" || route.page === "age")) return;
        e.preventDefault();
        state.group = b.getAttribute("data-group"); if ($("#ageInput")) $("#ageInput").value = ""; syncAgeChips();
        if (state.sportId) goSport(state.sportId, state.group);
        else if (state.view === "results") renderResults();
      });
      $("#ageGroups").addEventListener("keydown", function (e) {
        if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].indexOf(e.key) < 0) return;
        e.preventDefault();
        var chips = $$(".age-chip"), i = chips.indexOf(document.activeElement), dir = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
        var n = chips[(i + dir + chips.length) % chips.length]; n.focus(); n.click();
      });
    }
    if ($("#ageInput")) {
      $("#ageInput").addEventListener("input", function () {
        var g = groupForAge(this.value); if (g) { state.group = g; syncAgeChips(); }
      });
    }

    if ($("#searchForm")) {
      $("#searchForm").addEventListener("submit", function (e) {
        e.preventDefault(); closeList();
        var msg = $("#formMsg"), q = input.value.trim(); msg.textContent = "";
        if (!q) { msg.textContent = "Type a sport or tap one of the sport tiles below."; input.focus(); return; }
        var ageVal = $("#ageInput").value;
        if (ageVal) {
          var n = Number(ageVal);
          if (!isFinite(n) || n < 1 || n > 120) { msg.textContent = "Please enter an age between 3 and 99."; $("#ageInput").focus(); return; }
          state.group = groupForAge(n);
          if (n < 5) toast("These drills are designed for ages 5+; showing the 5–7 group — keep it playful and supervised.");
        }
        var s = findSport(q);
        if (s) { state.sportId = s.id; state.unknownName = ""; input.value = s.name; goSport(s.id, state.group); }
        else { state.sportId = null; state.unknownName = q; goSport(null, state.group, q); }
      });
    }

    function onFilter() {
      state.filters = { category: $("#fCategory").value, equip: $("#fEquip").value, space: $("#fSpace").value, duration: $("#fDuration").value };
      state.group = $("#fAge").value; if ($("#ageInput")) $("#ageInput").value = "";
      renderResults();
      if (state.plan) toast("Filters changed — tap Build again to refresh your practice.");
    }
    ["#fAge", "#fCategory", "#fEquip", "#fSpace", "#fDuration"].forEach(function (s) { if ($(s)) $(s).addEventListener("change", onFilter); });
    function resetFilters() { state.filters = { category: "", equip: "", space: "", duration: "" }; renderResults(); }
    if ($("#resetFilters")) $("#resetFilters").addEventListener("click", resetFilters);
    if ($("#emptyReset")) $("#emptyReset").addEventListener("click", resetFilters);

    if ($("#buildPracticeBtn")) $("#buildPracticeBtn").addEventListener("click", buildPlan);
    if ($("#practicePlan")) {
      $("#practicePlan").addEventListener("click", function (e) {
        if (e.target.closest("#reshuffleBtn")) buildPlan();
        else if (e.target.closest("#closePlanBtn")) { state.plan = null; renderPlan(); $("#buildPracticeBtn").focus(); }
        else if (e.target.closest("#printPlanBtn")) doPrint("print-plan", function () { return openAll($("#practicePlan")); });
      });
    }
    if ($("#printAllBtn")) $("#printAllBtn").addEventListener("click", function () { doPrint("print-all", function () { return openAll($("#drillGrid")); }); });
    if ($("#printFavBtn")) $("#printFavBtn").addEventListener("click", function () { doPrint("print-fav", function () { return openAll($("#favGrid")); }); });

    document.addEventListener("click", function (e) {
      var f = e.target.closest("[data-fav]"); if (f) { toggleFav(f.getAttribute("data-fav")); return; }
      var p = e.target.closest("[data-print]"); if (p) { printDrill(p.getAttribute("data-print"), p); return; }
    });
    window.addEventListener("storage", function (e) { if (e.key === FAV_KEY || e.key === LEGACY_FAV_KEY) { favs = loadFavs(); updateFavCount(); if (state.view === "favorites") renderFavorites(); } });
  }

  /* ---------- Init ---------- */
  renderAgeChips();
  renderTiles();
  bind();
  syncAgeChips();
  updateFavCount();

  if ($("#sportInput") && state.sportId && byId[state.sportId]) $("#sportInput").value = byId[state.sportId].name;
  if ($("#sportInput") && state.unknownName && state.unknownName !== "that sport") $("#sportInput").value = state.unknownName;
  if ($("#ageInput") && route.group) { /* keep empty; chips show group */ }

  if (route.page === "favorites") show("favorites");
  else if (route.page === "drill") {
    state.view = "results";
    updateFavCount();
    var found = slugToDrill[(route.sportId || "") + "/" + (route.slug || "")];
    if (found) {
      state.sportId = found.sport.id === "general" ? null : found.sport.id;
      if (found.sport.id === "general") state.unknownName = "that sport";
    }
  } else if (route.page === "sport" || route.page === "age") {
    state.view = "results";
    if ($("#results")) $("#results").hidden = false;
    syncAgeChips();
  } else if (state.view === "results") {
    show("results");
    if (route.page === "home" && $("#results")) $("#results").scrollIntoView({ block: "start" });
  } else if (route.page === "about" || route.page === "privacy") {
    updateFavCount();
  } else {
    show("home");
  }

  window.CoachDrills = { state: state, findSport: findSport, groupForAge: groupForAge, currentDrills: currentDrills, buildPlan: buildPlan };
})();
