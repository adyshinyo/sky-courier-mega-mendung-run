# Sky Courier — Mega Mendung Run

A 60-second event-booth mini game for Cloud9 x JetBrains Category 3. Pilot a paper-plane courier through Cirebon-inspired mega mendung waves, collect stars, build combos, and dodge storm clouds. Original code-drawn artwork, no paid assets, works offline in a browser.

## Play
Open `index.html`, or serve the folder: `python3 -m http.server 8000` then visit http://localhost:8000

Controls: mouse/touch, arrow keys, Space to start/restart. Sound can be muted.

## Test
`node tests/logic.test.js` — 10 logic tests (state, combo, lives, timer, speed cap, collision, grading, screen-shake decay).

## Design
Booth-first: one glance to understand, under a minute per run, instant restart, local best score, grade S/A/B/C. Game feel: trauma screen shake, hit-stop, squash-and-stretch, particles, combo pitch-up audio.

## JetBrains workflow
Developed and verified with JetBrains WebStorm 2026.3.1 (build WS-263.8311.213) under the Cloud9 x JetBrains All Products Pack license. On 2026-12-16 the project was opened and indexed in WebStorm, and a headless WebStorm code inspection was run over the whole project (report: `docs/WEBSTORM-INSPECTION.txt` — only weak warnings: unused `rng` export, unresolved browser/Node globals). A `package.json` with `test`/`start` scripts was added during that session so WebStorm/npm tooling picks the project up; `npm test` passes 10/10. Note: this WebStorm version stores project workspace state outside the repo, so no `.idea/` directory is generated in-tree; the inspection report is the in-repo evidence.

## Bahasa Indonesia
Game booth 60 detik: kumpulkan bintang, hindari awan badai, bangun combo. Buka `index.html` untuk main.

MIT License.
