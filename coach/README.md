# Coach: At-Home Sports Drills

Static site for [mjworkspace.com/coach/](https://mjworkspace.com/coach/). Parents and athletes pick a sport and age group to get home-practice drills, filters, favorites, print views, and a 20-minute practice builder.

The pages are prerendered HTML so GitHub Pages can serve crawlable URLs. Search, filters, favorites, and the practice builder still run in the browser.

## Rebuild

From the repository root:

```bash
node coach/build.js
```

That writes `/coach/` pages, `sitemap.xml`, and `robots.txt`.

## URL structure

- `/coach/` home
- `/coach/<sport>/` all drills for a sport
- `/coach/<sport>/<age>/` ages `5-7`, `8-10`, `11-13`, `14-18`, `adult`
- `/coach/<sport>/drills/<drill-slug>/` one drill
- `/coach/about/` and `/coach/privacy/`
- `/coach/favorites/` saved drills (browser only)

Old hash links such as `/coach/#sport=basketball&age=8-10` redirect to the matching path.

## Content

Drill data lives in `data/drills.js` and `data/more-sports.js`. After editing those files, rerun `node coach/build.js`.
