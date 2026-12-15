# Sky Courier — Mega Mendung Run

A 60-second event-booth mini game for Cloud9 x JetBrains Category 3. Pilot a paper-plane courier through Cirebon-inspired mega mendung waves, collect stars, build combos, and dodge storm clouds. Original code-drawn artwork, no paid assets, works offline in a browser.

## Play
Open `index.html`, or serve the folder: `python3 -m http.server 8000` then visit http://localhost:8000

Controls: mouse/touch, arrow keys, Space to start/restart. Sound can be muted.

## Test
`node tests/logic.test.js` — 10 logic tests (state, combo, lives, timer, speed cap, collision, grading, screen-shake decay).

## Design
Booth-first: one glance to understand, under a minute per run, instant restart, local best score, grade S/A/B/C. Game feel: trauma screen shake, hit-stop, squash-and-stretch, particles, combo pitch-up audio.

## JetBrains workflow (to complete before submission)
Rules require building with at least one JetBrains tool. Planned honest path: join hackathon after Devpost email confirmation, redeem All Products Pack code while supplies last, open this project in WebStorm/Rider trial (no card for IDE trial), make a real development pass there, commit `.idea/` as evidence, and write `AI_SHOWCASE.md` from that actual session. Do not claim JetBrains use before it happens.

## Bahasa Indonesia
Game booth 60 detik: kumpulkan bintang, hindari awan badai, bangun combo. Buka `index.html` untuk main.

MIT License.
