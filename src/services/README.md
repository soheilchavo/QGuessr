# Game API Service Layer

This directory contains the API service layer for Q-Guessr, handling all communication with the backend server.

## Files

### `gameApi.js`
Main API service with methods for:
- `getRandomLocation()` - Fetch a random location
- `submitGuess(playerName, locationId, guessedLat, guessedLon)` - Submit a guess
- `getLeaderboard()` - Get all player scores
- `getPlayerStats(playerName)` - Get stats for a specific player
- `getStats()` - Get server statistics
- `healthCheck()` - Check if backend is available

## Usage

```javascript
import gameApi from './services/gameApi';

// Get a random location
const location = await gameApi.getRandomLocation();

// Submit a guess
const result = await gameApi.submitGuess(
  'Alice',
  location.id,
  44.2265,    // guessed latitude
  -76.2448    // guessed longitude
);

// Get leaderboard
const leaderboard = await gameApi.getLeaderboard();
```

## Environment Configuration

Set `REACT_APP_API_URL` in `.env`:
```
REACT_APP_API_URL=http://localhost:5001/api
```

Defaults to `http://localhost:5001/api` if not set.

## Error Handling

All API methods throw errors with `message` and `status` properties:

```javascript
try {
  await gameApi.submitGuess(...);
} catch (error) {
  console.log(error.message);  // Error description
  console.log(error.status);   // HTTP status code
}
```

## Related Files

- `../context/GameContext.js` - React Context that uses this API
- `../config.js` - Configuration constants
- `../hooks/useGameMap.js` - Map integration hook
