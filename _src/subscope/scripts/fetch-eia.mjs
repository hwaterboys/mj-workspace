// Refreshes data/eia-regular.json from EIA's public weekly retail gasoline table (US government data, public domain).
// One HTTP request; run weekly at most (EIA publishes Mondays/Tuesdays). Usage: npm run eia
import fs from "node:fs";
const URL = "https://www.eia.gov/dnav/pet/pet_pri_gnd_a_epmr_pte_dpgal_w.htm";
const html = await (await fetch(URL, { headers: { "User-Agent": "SubScope/1.0 (price tracker; weekly refresh)" } })).text();
const dates = [...html.matchAll(/class="Series5"[^>]*>\s*([^<]+)/g)].map((m) => m[1].trim());
const toIso = (d) => { const [m, dd, yy] = d.split("/"); return `20${yy}-${m.padStart(2, "0")}-${dd.padStart(2, "0")}`; };
const rows = [];
for (const chunk of html.split('<tr class="DataRow">').slice(1)) {
  const name = chunk.match(/DataStub1">([^<]+)/);
  const vals = [...chunk.matchAll(/class="(?:DataB|Current2)">\s*([0-9.]+)/g)].map((m) => parseFloat(m[1]));
  if (name && vals.length >= 2) rows.push({ area: name[1].trim(), prev: vals.at(-2), latest: vals.at(-1) });
}
const released = (html.match(/Release Date:\s*([0-9/]+)/) || [])[1];
if (!rows.length || dates.length < 2) throw new Error("EIA page format changed; not updating.");
const out = {
  source: "U.S. Energy Information Administration, Weekly Retail Gasoline and Diesel Prices (regular gasoline, all formulations)",
  url: URL, week: toIso(dates.at(-1)), prevWeek: toIso(dates.at(-2)),
  released: released ? toIso(released.replace(/(\d+)\/(\d+)\/\d\d(\d\d)/, "$1/$2/$3")) : null,
  fetched: new Date().toISOString().slice(0, 10), unit: "$/gal incl. taxes", rows,
};
fs.writeFileSync("data/eia-regular.json", JSON.stringify(out, null, 2));
console.log(`EIA week ${out.week}: ${rows.length} areas`);
