# Q-Guessr Integration Guide

Complete guide for integrating the API layer with React components.

## Quick Start

### 1. Ensure Backend is Running

```bash
cd backend
npm start
# Should see: ✓ Q-Guessr Backend Server running on http://localhost:5001
```

### 2. Ensure Frontend Environment is Set

Check `.env` file exists in project root:
```
REACT_APP_API_URL=http://localhost:5001/api
```

### 3. Test the Connection

```javascript
// In browser console:
import gameApi from './src/services/gameApi';
const location = await gameApi.getRandomLocation();
console.log(location);
// Should print location object
```

---

## Component Architecture

### Required Wrapper

Wrap your app with `GameProvider`:

```javascript
// src/index.js
import { GameProvider } from './context/GameContext';
import App from './App';

ReactDOM.render(
  <GameProvider>
    <App />
  </GameProvider>,
  document.getElementById('root')
);
```

### Component Flow

```
App
├── PlayerNameScreen (enters name, starts game)
├── GameScreen (shows image + map, accepts guess)
│   ├── ImageDisplay (shows location image)
│   └── MapComponent (Leaflet map with click)
├── ResultScreen (shows score breakdown)
└── LeaderboardScreen (shows all players)
```

---

## Building Each Component

### 1. PlayerNameScreen

Handles player name entry and game start.

```javascript
import { useGame } from '../context/GameContext';

function PlayerNameScreen() {
  const { playerName, setPlayerName, startGame, error, clearError } = useGame();
  const [name, setName] = useState(playerName || '');

  const handleStart = async () => {
    const success = await startGame(name);
    if (success) {
      // Navigate to game screen
    }
  };

  return (
    <div className="name-screen">
      <h1>Q-Guessr</h1>
      <p>What's your name?</p>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter your name"
        onKeyPress={(e) => e.key === 'Enter' && handleStart()}
      />
      <button onClick={handleStart}>Start Game</button>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
```

### 2. GameScreen

Main game interface with image and map.

```javascript
import { useRef, useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { useGameMap } from '../hooks/useGameMap';

function GameScreen() {
  const mapRef = useRef(null);
  const { currentLocation, isLoadingLocation, submitGuess, isSubmittingGuess } =
    useGame();

  const { selectedCoords, clearMap, resetMapView } = useGameMap(
    mapRef,
    (lat, lon) => {
      // Optional: handle location selected
    }
  );

  const handleSubmitGuess = async () => {
    if (selectedCoords) {
      const result = await submitGuess(selectedCoords.lat, selectedCoords.lon);
      if (result) {
        // Navigate to result screen
      }
    }
  };

  return (
    <div className="game-screen">
      <div className="location-image">
        {currentLocation && (
          <img
            src={`http://localhost:5001${currentLocation.image_url}`}
            alt={currentLocation.name}
          />
        )}
      </div>

      <div className="map-container" ref={mapRef} style={{ height: '400px' }} />

      <div className="controls">
        <button onClick={handleSubmitGuess} disabled={!selectedCoords || isSubmittingGuess}>
          {isSubmittingGuess ? 'Submitting...' : 'Submit Guess'}
        </button>
        <button onClick={clearMap}>Clear Guess</button>
      </div>
    </div>
  );
}
```

### 3. ResultScreen

Shows score and reveals correct location.

```javascript
import { useGame } from '../context/GameContext';
import { formatDistance, formatScore } from '../config';

function ResultScreen({ onNext }) {
  const { lastResult, fetchNextLocation } = useGame();

  if (!lastResult) return null;

  const handleNext = async () => {
    await fetchNextLocation();
    onNext();
  };

  return (
    <div className="result-screen">
      <h2>Score: {formatScore(lastResult.score)}</h2>

      <div className="result-details">
        <p>
          Distance: <strong>{formatDistance(lastResult.actual_distance_meters)}</strong>
        </p>
        <p>
          Correct Location: <strong>{lastResult.correct_location.name}</strong>
        </p>
        <p>Multiplier: {lastResult.multiplier}x</p>
      </div>

      <button onClick={handleNext}>Next Round</button>
      <button onClick={() => showLeaderboard()}>View Leaderboard</button>
    </div>
  );
}
```

### 4. LeaderboardScreen

Shows all players and their scores.

```javascript
import { useGame } from '../context/GameContext';
import { formatScore } from '../config';

function LeaderboardScreen() {
  const { leaderboard, isLoadingLeaderboard, fetchLeaderboard } = useGame();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  if (isLoadingLeaderboard) return <div>Loading leaderboard...</div>;

  return (
    <div className="leaderboard-screen">
      <h1>Leaderboard</h1>
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Score</th>
            <th>Guesses</th>
            <th>Avg Distance</th>
          </tr>
        </thead>
        <tbody>
          {leaderboard.map((player, index) => (
            <tr key={player.player_name}>
              <td>{index + 1}</td>
              <td>{player.player_name}</td>
              <td>{formatScore(player.total_score)}</td>
              <td>{player.guesses}</td>
              <td>{Math.round(player.avg_distance)}m</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

## State Management Flow

### Starting Game

```
User enters name → calls startGame()
  ↓
startGame() validates name
  ↓
Saves to localStorage
  ↓
Calls fetchNextLocation()
  ↓
Sets gameStarted = true
  ↓
currentLocation is populated
```

### During Game

```
User clicks map → selectedCoords set
  ↓
User clicks "Submit Guess"
  ↓
Calls submitGuess(lat, lon)
  ↓
API sends to backend
  ↓
Backend calculates score
  ↓
lastResult populated with response
  ↓
Show ResultScreen
```

### Leaderboard

```
User clicks "View Leaderboard"
  ↓
Calls fetchLeaderboard()
  ↓
API fetches all scores
  ↓
leaderboard array populated
  ↓
Show LeaderboardScreen
```

---

## Common Patterns

### Show Loading State

```javascript
import { useGame } from '../context/GameContext';

function MyComponent() {
  const { isLoadingLocation, currentLocation } = useGame();

  if (isLoadingLocation) return <div>Loading...</div>;
  if (!currentLocation) return <div>No location</div>;

  return <div>{currentLocation.name}</div>;
}
```

### Handle Errors

```javascript
import { useEffect } from 'react';
import { useGame } from '../context/GameContext';

function MyComponent() {
  const { error, clearError } = useGame();

  useEffect(() => {
    if (error) {
      // Show error toast/alert
      console.error(error);
    }
  }, [error]);

  return (
    <>
      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError}>Dismiss</button>
        </div>
      )}
    </>
  );
}
```

### Use Map Component

```javascript
import { useRef } from 'react';
import { useGameMap } from '../hooks/useGameMap';

function MapView({ onSelect }) {
  const mapRef = useRef(null);
  const { selectedCoords, showCorrectLocation, clearMap } = useGameMap(
    mapRef,
    onSelect
  );

  return (
    <div>
      <div ref={mapRef} style={{ height: '500px', width: '100%' }} />
      {selectedCoords && (
        <p>
          Selected: {selectedCoords.lat.toFixed(4)}, {selectedCoords.lon.toFixed(4)}
        </p>
      )}
    </div>
  );
}
```

---

## Troubleshooting

### "API Error" / Connection Issues

1. Check backend is running: `curl http://localhost:5001/api/health`
2. Check `.env` file has correct `REACT_APP_API_URL`
3. Check CORS settings in browser console
4. Try restarting both servers

### "No locations found"

1. Check backend has data: `curl http://localhost:5001/api/stats`
2. Ensure `node seed.js` was run in backend
3. Check database file exists: `backend/data/game.db`

### Map not showing

1. Check Leaflet CSS is imported in App.css
2. Check map container has height
3. Check browser console for errors

### Player name not persisting

1. Check localStorage is enabled in browser
2. Check key name: `qGuessr_playerName`
3. Try clearing localStorage and starting fresh

---

## Next Steps

1. Create the component files
2. Implement each component using patterns above
3. Wire them together in App.js with game flow state
4. Add CSS styling
5. Test end-to-end
6. Deploy!

---

## API Reference

See `src/API_LAYER_GUIDE.md` for complete API documentation.

## File Structure

```
src/
├── services/
│   ├── gameApi.js              # API methods
│   └── README.md
├── context/
│   ├── GameContext.js          # State management
│   └── README.md
├── hooks/
│   ├── useGameMap.js           # Map integration
│   └── useLocalStorage.js      # Storage hook
├── utils/
│   └── coordinates.js          # Math utilities
├── config.js                   # Constants
├── API_LAYER_GUIDE.md          # Complete guide
└── App.js                      # Main app
```
