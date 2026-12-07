# Kumple Events API

NestJS MVC backend for the Kumple event catalogue. Event records are stored in
memory and reset to the sample events whenever the server restarts.

The game catalogue is read from Supabase by the backend. The browser only calls
this NestJS API; Supabase credentials stay on the server.

## Run

```powershell
cd kumple-be
npm install
npm run start:dev
```

The API listens on `http://localhost:3000`. Set `PORT` to change the port and
`FRONTEND_ORIGIN` to change the allowed frontend origin (defaults to
`http://localhost:5173`).

## Supabase game catalogue

The backend loads environment values from `.env` or `src/.env`. Configure
`SUPABASE_URL` and the server-side `SUPABASE_KEY` there. Never expose the
Supabase secret key through a `VITE_` variable or frontend code.

The default table name is `boardgames`, matching the current Supabase schema;
set `SUPABASE_GAMES_TABLE` if you use another table. It must include `game_id`
and `name` columns. Display fields are mapped from `category`, `min_players`,
`max_players`, `min_playtime`, `max_playtime`, `playing_time`, `image`,
`thumbnail`, `description`, and `average_rating`.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/games?search=catan` | Search game names |
| GET | `/games/:id` | Read game details |

## Event routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/events` | List events |
| GET | `/events/:id` | Read one event |
| POST | `/events` | Create an event |
| PATCH | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an event |
| POST | `/events/:id/join` | Join an event |

Create/update payloads validate title, description, venue, date, time, capacity
(2-30), and a non-empty list of unique games. Invalid bodies return `400`;
missing events return `404`; joining a full event or reducing capacity below
the current participant count returns `409`.

## REST Client and verification

Open `test/events.http` in VS Code with the REST Client extension and run each
request from top to bottom. The create response supplies the event ID used by
the following read, update, and delete requests. Capture a screenshot of each
request and its response in the assignment document.

```powershell
npm test
npm run test:e2e
npm run lint
npm run build
```

The e2e tests exercise the full CRUD flow, validation errors, and conflict
handling. Game endpoint tests mock Supabase so the test suite does not require
database access.
