# Sky Courier — Mega Mendung Run

A 60-second event-booth mini game for Cloud9 x JetBrains Category 3. Pilot a paper-plane courier through Cirebon-inspired mega mendung waves, collect stars, build combos, and dodge storm clouds. In the final 20 seconds the big boss **Paksi Naga Liman** — the Cirebon keraton creature (garuda wings, dragon body, elephant trunk holding a trisula), drawn in code in black-and-gold with flames — swoops in and hurls flame orbs; every star you collect wounds it, and defeating it (12 hits) grants +500. Original code-drawn artwork, no paid assets, works offline in a browser.

## Play
Play online: https://adyshinyo.github.io/sky-courier-mega-mendung-run/
Or open `index.html`, or serve the folder: `python3 -m http.server 8000` then visit http://localhost:8000

## Watch
Demo videos on YouTube [**@shinyoda**](https://youtube.com/@shinyoda) — start with the boss-fight Short: https://youtube.com/shorts/6oKeVfe__Ig

Controls: mouse/touch, arrow keys, Space to start/restart. Sound can be muted.

## Test
`node tests/logic.test.js` — 15 logic tests (state, combo, lives, timer, speed cap, collision, grading, screen-shake decay, boss start/damage/defeat-bonus/attack pattern).

## Design
Booth-first: one glance to understand, under a minute per run, instant restart, local best score, grade S/A/B/C. Game feel: trauma screen shake, hit-stop, squash-and-stretch, particles, combo pitch-up audio.

## JetBrains workflow
Developed and verified with JetBrains WebStorm 2026.3.1 (build WS-263.8311.213) under the Cloud9 x JetBrains All Products Pack license. On 2026-12-16 the project was opened, trusted, and indexed in WebStorm; shared run configurations (`.run/Test_logic.run.xml`, `.run/Serve_game.run.xml` — npm `test`/`start`) and a shared `.editorconfig` code style were added and picked up by the IDE (its workspace recorded `npm.Serve game` as the selected run configuration), and WebStorm generated the in-repo `.idea/` project files (`modules.xml`, `cloud9-minigame.iml`). A headless WebStorm code inspection was also run over the whole project (report: `docs/WEBSTORM-INSPECTION.txt` — only weak warnings: unused `rng` export, unresolved browser/Node globals; session screenshot: `docs/webstorm-session.png`). `npm test` passes 15/15. Honest note: the IDE itself is not yet signed in to the JetBrains account that holds the redeemed license, so the GUI stops at the activation dialog; sign-in is still pending.

## Bahasa Indonesia
Game booth 60 detik: kumpulkan bintang, hindari awan badai, bangun combo. Di 20 detik terakhir boss besar Paksi Naga Liman muncul — bintang yang dikumpulkan melukainya, kalahkan buat +500. Buka `index.html` untuk main.

MIT License.
