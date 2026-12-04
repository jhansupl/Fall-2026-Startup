# Maze Racer

This `README.md` documents my startup application for BYU CS 260. It follows the pattern from the [startup-example](https://github.com/webprogramming260/startup-example) repo: the sections below describe the application as a whole, and each deliverable gets its own checklist section (further down) describing what was actually completed for that milestone, referencing the grading rubric.

## Specification

### Elevator pitch

Ever crushed a word puzzle before your coffee finished brewing and wanted a race with more bite? Maze Racer drops you and your friends into the exact same procedurally generated maze at the exact same instant — first one to the exit wins, and you can watch everyone else's marker scrambling through the walls in real time. No two mazes repeat, so there's always a new one to beat, and a persistent leaderboard keeps score of who's actually the fastest in the group. It's the daily-puzzle stickiness of Wordle combined with the head-to-head thrill of a live race — simple enough to learn in five seconds, competitive enough to keep people coming back.

### Design

Home screen — login/register, today's maze preview, and the leaderboard:

![Home screen wireframe](readmeDesign/mazeRacerHome.png)

Live race screen — the maze, opponents' realtime positions, and the post-win screen:

![Race screen wireframe](readmeDesign/mazeRacerRace.png)

### Key features

- Instant, procedurally generated maze (a new random layout every game, generated with a recursive-backtracker algorithm)
- Solve solo against the clock, or race friends on the identical maze at the same time
- Live tracking of every racer's position and rank as they move through the maze
- Secure account registration/login so scores are tied to a real player
- Persistent leaderboard of best solve times
- A small reward (a joke fetched from a public API) shown after finishing a race

### Technologies

I am going to use the required technologies in the following ways:

- **HTML** - Structural pages for login/registration, the home/lobby screen (maze preview + leaderboard), and the maze race screen.
- **CSS** - Grid-based layout for rendering the maze walls, responsive layout for the lobby and race screens, and simple animation for racer markers moving through the maze.
- **React** - Components for the login form, the maze grid, the live rankings sidebar, and the leaderboard, with React Router switching between the lobby, an active race, and the post-race screen.
- **Service** - Backend Node/Express endpoints for:
  - register, login, logout
  - generate a new maze (returns a seed so every racer gets the identical layout)
  - save a completed race time
  - get the leaderboard
  - a call to the third-party [icanhazdadjoke.com](https://icanhazdadjoke.com/api) API (no auth required, supports CORS/HTTPS) to fetch a joke shown after a player finishes a race
- **DB** - MongoDB storing user accounts/credentials, maze seeds, and race results used to build the leaderboard.
- **WebSocket** - While a race is active, each racer's position updates are broadcast to every other racer in that race so everyone sees live movement and live rankings without refreshing.

## Specification Deliverable

For this deliverable I did the following:

- [x] I completed the prerequisites for this deliverable (Git commit requirement)
- [x] Proper use of Markdown
- [x] A concise and compelling elevator pitch
- [x] Description of key features
- [x] Description of how I will use each technology
- [x] One or more rough sketches of my application (embedded above using Markdown image references)

## AWS Deliverable

For this deliverable I did the following:

- [x] Rented an EC2 server from AWS (t3.micro instance, public IP `3.93.175.129`) and confirmed it's accessible over HTTP by opening the security group's inbound rules to allow ports 80 and 443 (only SSH/22 was open by default)
- [x] Leased a domain name (`jonaslee.com` via Namecheap) and pointed it at my server with an `A` record for the root domain and a wildcard `A` record (`*`) for subdomains, both resolving to `3.93.175.129`
- [x] Configured my Caddyfile so the server is reachable over HTTPS at my hostname — Caddy automatically obtained Let's Encrypt certificates for `www.jonaslee.com` and `startup.jonaslee.com`. Verified `https://jonaslee.com`, `https://www.jonaslee.com`, and `https://startup.jonaslee.com` all return the default page over HTTPS.

## Startup HTML Deliverable

For this deliverable I did the following:

- [x] HTML pages for each component of my application: `index.html` (home/lobby), `login.html` (login/register), `race.html` (live race), `scores.html` (high scores), `about.html` (about)
- [x] Proper use of `header`, `nav`, `main`, and `footer` on every page
- [x] Links between all pages via a shared nav menu
- [x] Application textual content: elevator pitch and key features on `index.html`/`about.html`
- [x] Placeholder for 3rd-party service call: the icanhazdadjoke.com reward shown in the "Race Complete" section of `race.html`
- [x] Application images: `images/maze-preview.png`, a rendered raster image of the maze, shown on `index.html`'s "Today's Maze" preview (`race.html`'s live maze stays as inline SVG since it becomes real generated content in the React deliverable)
- [x] Login placeholder, including user name display: `login.html` has login/register forms plus a separate "once you're signed in" block showing the username, stats, and a logout button
- [x] Database data placeholder: full high-scores table on `scores.html`, with a shorter teaser table on `index.html`
- [x] WebSocket data placeholder: "Live Rankings" list on `race.html`, labeled as realtime racer position data
- [x] My name and a link to this GitHub repository are displayed on the home page and in the footer of every page
- [x] Prerequisite: reviewed and deployed Simon HTML to `https://simon.jonaslee.com` (required fixing my Caddyfile, which had no route for that subdomain — see notes.md)
- [x] Deployed this project to my production environment with `deployFiles.sh -s startup`, available at `https://startup.jonaslee.com`

## Startup CSS Deliverable

For this deliverable I did the following:

- [x] Prerequisite: reviewed and deployed Simon CSS to `https://simon.jonaslee.com`
- [x] Visually appealing colors and layout, no overflowing elements: a consistent color palette (dark indigo header/accents, light card backgrounds) applied across all 5 pages, with content grouped into card sections so nothing runs edge-to-edge or overflows its container
- [x] Use of a CSS framework: Bootstrap, loaded via CDN on every page, and actually used for the login/register layout on `login.html` (`row`/`col-md-6` grid, stacking on narrow screens)
- [x] All visual elements styled using CSS: header/nav, card sections, forms/inputs/buttons, tables (dark header + zebra-striped rows), the maze image/SVG, the live rankings list, the reward blockquote, and the Key Features/Technology lists
- [x] Responsive to window resizing using flexbox and/or grid: flexbox for the header/nav and form layout, Bootstrap's grid for the login/register columns, and a media query that stacks the header on narrow screens
- [x] Use of an imported font: Google Fonts' Rubik, imported in `main.css` and applied to the whole page
- [x] Use of different selector types: element (`body`, `nav`, `table`, `button`, ...), class (`.card-section`, `.maze-preview`, `.info-list`, ...), ID (`#loggedInUser`), and pseudo selectors (`:hover`, `:focus`, `:nth-child(even)`, `:last-child`)
- [x] Deployed this project to my production environment with `deployFiles.sh -s startup`, available at `https://startup.jonaslee.com`

## Startup React Phase 1: Routing Deliverable

For this deliverable I did the following:

- [x] Prerequisite: ported Simon CSS to Simon React (Vite + React Router, one component per page) and deployed it to `https://simon.jonaslee.com` with `deployReact.sh`
- [x] A link to this GitHub repository is displayed in the footer of every page and on the About page
- [x] Bundled using Vite: `package.json` has `dev`/`build`/`preview` scripts, `index.html` + `index.jsx` are the Vite entry point, and `npm run build` outputs the production bundle to `dist/`
- [x] Multiple React components containing my HTML and CSS: `src/home/home.jsx`, `src/login/login.jsx`, `src/race/race.jsx`, `src/scores/scores.jsx`, `src/about/about.jsx`, plus `src/app.jsx` for the shared header/nav/footer. The CSS from the previous phase lives unchanged in `src/app.css`, and Bootstrap is now installed from npm instead of a CDN link
- [x] React router: `BrowserRouter` with `NavLink` navigation and routes for `/`, `/login`, `/race`, `/scores`, `/about`, and a 404 fallback
- [x] Static pages (`login.html`, `race.html`, `scores.html`, `about.html`) were removed once each had a matching component. The scores table is rendered from an array instead of copy-pasted rows
- [x] No reactivity yet, as intended for this phase. The only behavior is that the login forms call `preventDefault` so submitting doesn't reload the page
- [x] Replaced `deployFiles.sh` with `deployReact.sh`, available at `https://startup.jonaslee.com`

## React part 2: Reactivity

- [x] **Multiple interactive React components (70%)**: Login uses controlled fields for sign-in and registration, checks matching passwords, remembers the username in `localStorage`, and supports logout. Home displays that username and the three fastest saved results. Scores loads saved results, seeding eight example rows on the first visit.
- [x] Race supports arrow-key movement with wall collisions, a running timer, and a finish screen. Reaching the exit stops movement and the timer, saves one result with username/time/date, and sorts results fastest first. Leave and reopen Race to start another run.
- [x] **`useState` and `useEffect` (30%)**: state drives forms, validation messages, usernames, leaderboard rows, player position, time, opponent rankings, and the finish-line joke. Effects load saved data, save completed races, fetch the reward, and install timers and keyboard listeners with cleanup.
- [x] Mocked future services: `localStorage` stands in for login and database persistence; opponent percentages advance with `setInterval` instead of WebSocket messages. The fixed maze stands in for the future maze-generation endpoint. Login does not validate stored credentials; passwords are not persisted, and the displayed login statistics are sample values. Data is local to each browser.
- [x] The finish screen requests a joke from the icanhazdadjoke API, with a hardcoded fallback on a failed request.
- [x] My name and GitHub repository link remain in the shared footer, including on Home. Learning notes are in `notes.md`, and work is recorded in small commits.
- [x] Reviewed and deployed the instructor's Simon React P2 implementation to [simon.jonaslee.com](https://simon.jonaslee.com), with login and game start verified in the browser.
- [x] Deployed Maze Racer with `deployReact.sh -s startup` from a clean staging folder to [startup.jonaslee.com](https://startup.jonaslee.com).

Verification: the production build passes. Browser checks passed locally and on production for registration and password mismatch, login state/logout, wall collisions, timer/finish behavior, one score per race, saved-score ordering, navigation and reloads, and reward rendering with a controlled API response. A separate browser request to the real joke API returned HTTP 200 and a joke.

## Startup Service Deliverable

- [x] **Node.js and Express HTTP service** – `service/index.js` starts an Express app on port 4000 (or the port passed on the command line). Backend dependencies live in `service/package.json`, separate from the frontend's.
- [x] **Frontend served by Express static middleware** – `app.use(express.static('public'))` serves the built Vite bundle, and unknown paths fall back to `index.html` for React Router.
- [x] **Frontend calls a third party service** – the Race page fetches a joke from icanhazdadjoke.com when a race finishes (with a fallback joke if the request fails).
- [x] **Backend service endpoints** – `POST /api/auth/create`, `POST /api/auth/login`, `DELETE /api/auth/logout`, `GET /api/scores` and `POST /api/score`.
- [x] **Frontend calls the service endpoints** – Login registers, signs in and logs out through the auth endpoints; Scores and Home load the leaderboard from `GET /api/scores`; Race posts a finished run to `POST /api/score`. `vite.config.js` proxies `/api` to port 4000 during development.
- [x] **Registration, login, logout and an auth-protected endpoint** – a random token is stored in an `httpOnly` cookie; `POST /api/score` runs through a `verifyAuth` middleware and returns 401 without a valid token.
- [x] **bcrypt password hashing** – passwords are hashed with `bcryptjs` before being stored and compared with `bcrypt.compare` on login.

At the time of this deliverable, users and scores were held in memory by the service, so they reset when the service restarted. The Startup DB deliverable below replaced that with MongoDB.

Deployed with `deployService.sh -s startup` to https://startup.jonaslee.com. Caddy now reverse-proxies the subdomain to the Express service on port 4000, so `/api` calls reach the backend and the service also serves the built frontend.

## Startup DB Deliverable

- [x] **Stores application data in MongoDB (50%)** – `service/database.js` connects to a MongoDB Atlas cluster (database `mazeracer`). Race results are inserted into the `score` collection by `POST /api/score` and read back by `GET /api/scores`, which returns the ten fastest times. Each document stores the display time (`m:ss`) and a numeric `seconds` field, so the database does the sorting. The 8 starter leaderboard rows are inserted once, when the collection is empty.
- [x] **Stores and retrieves credentials in MongoDB (50%)** – registration inserts a document into the `user` collection with the bcrypt-hashed password. Login looks the user up and compares the hash. A random token is saved on the user document and sent as an `httpOnly` cookie. `verifyAuth` finds the user by that token before allowing `POST /api/score`, and logout removes the token from the database.
- [x] **Credentials are not in the repository** – the Atlas hostname, user name and password are in `service/dbConfig.json`, which is gitignored. `service/dbConfig.example.json` shows the expected shape. The deploy script copies `service/*.json` to the server.
- [x] **Simon DB deployed** – the instructor's Simon DB project runs at https://simon.jonaslee.com against its own `simon` database on the same Atlas cluster, with its own `dbConfig.json` on the server.
- [x] Deployed to https://startup.jonaslee.com with `deployService.sh -s startup`.

Verification: with the live service I registered a user, posted a score, restarted the pm2 process, and confirmed the score and login were still there. I also confirmed in the database that the stored password is a bcrypt hash, then deleted my test records. Notes on what I learned are in `notes.md`.

## WebSocket Deliverable

- [x] **Backend listens for WebSocket connections (20%)** – `service/peerProxy.js` uses the `ws` package. `index.js` passes the HTTP server returned by `app.listen` to `peerProxy`, which handles the `upgrade` event for the `/ws` path only. The racer's name is looked up from the auth cookie (`token`), so a client cannot choose it. It also pings every connection every 10 seconds and drops ones that stop answering.
- [x] **Frontend makes a WebSocket connection (20%)** – `src/race/race.jsx` opens `wss://<host>/ws` (`ws://` on plain http) when the race page mounts and closes it when the page unmounts. `vite.config.js` proxies `/ws` to the service on port 4000 for development.
- [x] **Data is sent over the WebSocket (20%)** – each client sends `{type: 'progress', pct}` whenever it moves. The service validates it (valid JSON, known type, numeric, clamped to 0-100) and forwards `{type: 'progress', id, name, pct}` to every other connection. When a racer disconnects, the service sends `{type: 'leave', id}`. A client that sees a racer it has not seen before replies with its own progress, so late joiners appear immediately.
- [x] **WebSocket data is displayed in the interface (20%)** – the "Live Rankings" list on the race page ranks you and everyone connected by how far through the maze they are, and shows whether the socket is connected.
- [x] **Application is fully functional, no mocks or placeholders (20%)** – the random-progress opponents were removed. The maze is generated from the date (`src/race/maze.jsx`, a seeded depth-first generator that always has a route to the exit), so every racer gets the same maze each day, and the home page preview draws that same maze. The signed-in user is read from the service (`GET /api/auth/me`), not `localStorage`, and scores are saved under the authenticated user's name.
- [x] **Simon WebSocket deployed** – the instructor's Simon WebSocket project runs at https://simon.jonaslee.com (database `simon`).
- [x] Deployed to https://startup.jonaslee.com with `deployService.sh -s startup`. The live `wss://startup.jonaslee.com/ws` connection works through Caddy.

Verification: I tested the service with two Node `ws` clients (relay, clamping, malformed JSON, wrong path, leave message), then with two browser tabs on the race page where moving in one tab updated the rankings in the other. After deploying I connected two clients to the live `wss://` endpoint and confirmed the relay and leave messages. Notes on what I learned are in `notes.md`.
