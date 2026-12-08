# QGuessr

A location-guessing game for Queen's University campus. You see a photo taken somewhere on campus, drop a pin on the map where you think it was taken, and score points based on how close you were.

## Game modes

- **The Essential 50**: play through the essential campus locations in random order with no repeats. Scoring rewards both accuracy and speed.
- **Random**: guess random locations within the campus bounds for as many rounds as you like. Scoring is accuracy-based.

Each mode has its own leaderboard.

## Tech stack

- React 19 (Create React App)
- Leaflet for the interactive map
- Vercel Analytics
- Nginx and Docker for production serving

This repository is the frontend only. It talks to a separate QGuessr backend API.

## Getting started

### Prerequisites

- Node.js 18+
- A running QGuessr backend (defaults to `http://localhost:5001/api`)

### Install and run

```bash
npm install
npm start
```

The app runs at [http://localhost:3000](http://localhost:3000).

### Environment variables

Create a `.env` file in the project root:

```
REACT_APP_API_BASE_URL=http://localhost:5001/api
```

## Scripts

| Command         | Description                              |
| --------------- | ---------------------------------------- |
| `npm start`     | Start the development server             |
| `npm run build` | Build an optimized production bundle     |
| `npm test`      | Run tests in watch mode                  |

## Docker

The Dockerfile does a multi-stage build: it builds the React app with Node, then serves the static bundle with Nginx on port 3000.

```bash
docker build --build-arg REACT_APP_API_BASE_URL=https://your-api.example.com/api -t qguessr-frontend .
docker run -p 3000:3000 qguessr-frontend
```

## Project structure

```
src/
├── components/   # Screens: player name, mode selection, game, result, summary, leaderboard
├── context/      # GameContext: global game and session state
├── hooks/        # useGameMap, useLocalStorage
├── services/     # gameApi: backend API client
├── styles/       # Per-component CSS
├── utils/        # Coordinate helpers
└── config.js     # API config, campus bounds, formatting helpers
```

## More docs

- [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md): wiring the API layer into components
- [COMPONENTS_SUMMARY.md](COMPONENTS_SUMMARY.md): overview of each UI component
- [src/services/README.md](src/services/README.md): API service layer
- [src/context/README.md](src/context/README.md): game context
