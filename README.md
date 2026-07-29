# PitStop

PitStop is a full-stack web application for personalized road-trip planning. Users
sign in, set travel preferences and a "vibe," explore Points of Interest (POIs) in Ontario, and build, reorder, save, and export multi-stop
itineraries onto a live map.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Create React App), Tailwind CSS |
| Maps & routing | Mapbox GL JS, Mapbox Directions API |
| Authentication | Firebase Auth (email/password + Google sign-in) |
| Backend | Node.js, Express |
| Database | MySQL |
| Testing | Jest + React Testing Library (unit), Cypress (end-to-end) |

---

## Features

**Authentication**
- Email/password registration and login with client-side validation
- Google sign-in, password reset, and logout
- Firebase user records synced to the application database

**Preferences and vibes**
- Multi-select travel preferences, saved per user and editable later
- "Vibe" selection that reweights POI recommendations, plus a no-preference mode

**Discovery**
- Filter POIs by city and neighbourhood
- POI cards showing name, category, neighbourhood, rating, reviews, and an
  expandable explanation of why an item was recommended

**Itinerary builder**
- Add, remove, and drag-to-reorder stops
- Live route rendering with distance and duration via Mapbox Directions
- Save, revisit, and delete trips; export to Google Maps and to PDF

---

## Getting started

### Prerequisites

- Node.js 18+ and Yarn
- A MySQL server
- A [Mapbox](https://account.mapbox.com) account (free tier is sufficient)
- A [Firebase](https://console.firebase.google.com) project with Email/Password
  and Google sign-in enabled

### 1. Install dependencies

```bash
yarn install
cd client && yarn install && cd ..
```

### 2. Configure environment variables

No credentials are committed to this repository. Create your own from the
templates:

```bash
cp .env.example .env                # backend: MySQL connection
cp client/.env.example client/.env  # frontend: Mapbox + Firebase
```

Then fill in the values in both files. Both `.env` files are git-ignored.

### 3. Set up the database

```bash
node setup-database.js
```

This creates the schema defined in `database-schema.sql`.

### 4. Run the app

```bash
yarn dev
```

This starts the Express API and the React dev client together. The client runs on
`http://localhost:3000` and the API on `http://localhost:5000`.

---

## Testing

```bash
cd client
yarn test          # Jest unit and component tests
yarn cypress:open  # Cypress end-to-end tests
```

---

## Project structure

```
.
├── server.js              # Express API and route handlers
├── config.js              # DB config, read from environment variables
├── setup-database.js      # Schema bootstrap script
├── database-schema.sql
└── client/
    ├── cypress/e2e/       # End-to-end test suites
    └── src/
        ├── components/App/
        │   ├── Firebase/       # Firebase auth wrapper
        │   ├── Login/          # Login and registration pages
        │   ├── Navigation/     # Map, routing, and itinerary view
        │   ├── CreateItinerary.js
        │   ├── ExplorePOIs.js
        │   ├── POICard.js
        │   ├── PreferenceSelect.js
        │   └── VibeSelect.js
        └── utils/
```

---

## Team

Built by a team of five:

- Heeseung (Joey) Oh ([@heeseungoh](https://github.com/heeseungoh))
- Hiro Chen ([@takuhiro8](https://github.com/takuhiro8))
- Ibrahim Ahmadi ([@i2ahmadi](https://github.com/i2ahmadi))
- Kevin Liu ([@kevin-bento](https://github.com/kevin-bento))
- Mohammed A. ([@a389moha](https://github.com/a389moha))


## Academic integrity

This repository is published as a portfolio piece so that others can see the work.
If you are currently enrolled in MSci 245 or a similar course, **do not copy this
code into your own submission** — doing so is academic misconduct at essentially
every institution, and it is trivially detectable. Read it, learn from it, and
write your own.

---

## Note on credentials

All API keys, tokens, and database credentials have been removed from this
repository and replaced with environment variables. To run the project you will
need to supply your own Mapbox token, Firebase project config, and MySQL
credentials, as described in [Getting started](#getting-started).
