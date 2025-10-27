# React API Layer - Complete Guide

This document describes the complete API layer for Q-Guessr frontend.

## Architecture Overview

```
┌─────────────────────────────────────────┐
│         React Components               │
│  (to be built: PlayerName, Game, etc)  │
└──────────────┬──────────────────────────┘
               │ uses
               ↓
┌─────────────────────────────────────────┐
│        GameContext (useGame hook)       │
│  - State management                     │
│  - Session persistence                  │
│  - Loading states                       │
└──────────────┬──────────────────────────┘
               │ calls
               ↓
┌─────────────────────────────────────────┐
│      gameApi Service (gameApi.js)       │
│  - getRandomLocation()                  │
│  - submitGuess()                        │
│  - getLeaderboard()                     │
│  - etc.                                 │
└──────────────┬──────────────────────────┘
               │ makes HTTP requests
               ↓
┌─────────────────────────────────────────┐
│   Backend API (Node.js/Express)         │
│   Running on localhost:5001             │
└─────────────────────────────────────────┘
```

## Files Created

### 1. `src/services/gameApi.js`
Main API service module with all backend communication methods.

**Key Methods:**
```javascript
getRandomLocation()        // Returns: { id, name, image_url, difficulty, ... }
submitGuess(...)          // Submit player guess, returns: { score, distance, ... }
getLeaderboard()          // Returns: array of player scores
getPlayerStats(name)      // Returns: player specific stats
getStats()                // Returns: server statistics
healthCheck()             // Returns: { status, timestamp }
```

### 2. `src/context/GameContext.js`
React Context for global game state using the `useGame()` hook.

**Key Features:**
- Manages player name (persisted to localStorage)
- Manages current location and game flow
- Manages guess results and scoring
- Manages leaderboard
- Loading states for all async operations
- Error handling

**Usage:**
```javascript
const { playerName, gameStarted, currentLocation, lastResult, ... } = useGame();
```

### 3. `src/config.js`
Configuration constants and utility functions.

**Includes:**
- API base URL
- Campus coordinate bounds
- Difficulty level definitions
- Helper functions (formatDistance, formatScore, etc.)

### 4. `src/hooks/useGameMap.js`
Custom React hook for Leaflet map integration.

**Features:**
- Initialize map with Queen's campus bounds
- Handle click-to-select location
- Show guess and correct location markers
- Draw line between points
- Clear and reset map

**Usage:**
```javascript
const { selectedCoords, showCorrectLocation, clearMap, resetMapView } =
  useGameMap(containerRef, onLocationSelected);
```

### 5. `src/hooks/useLocalStorage.js`
Custom React hook for persistent storage.

**Usage:**
```javascript
const [value, setValue] = useLocalStorage('key', defaultValue);
```

### 6. `src/utils/coordinates.js`
Coordinate calculation utilities.

**Functions:**
- `calculateDistance(lat1, lon1, lat2, lon2)` - Haversine formula
- `formatLatitude(lat)` - Format for display
- `formatLongitude(lon)` - Format for display
- `calculateBearing(...)` - Get direction between points
- `getCardinalDirection(bearing)` - Convert bearing to direction

## Data Flow Example

### Starting a Game

```javascript
const { playerName, startGame, currentLocation } = useGame();

// 1. Player enters name
await startGame('Alice');
// ↓ calls GameContext.startGame()
// ↓ calls gameApi.getRandomLocation()
// ↓ sets currentLocation state

// 2. Component receives location
console.log(currentLocation);
// { id: 1, name: "Stauffer", image_url: "/images/...", difficulty: 3 }

// 3. Display image and map to player
```

### Submitting a Guess

```javascript
const { submitGuess, lastResult } = useGame();

// 1. Player clicks on map at coords (44.2265, -76.2448)
await submitGuess(44.2265, -76.2448);
// ↓ calls GameContext.submitGuess()
// ↓ calls gameApi.submitGuess()
// ↓ sets lastResult state

// 2. Component receives result
console.log(lastResult);
// {
//   score: 4875,
//   actual_distance_meters: 125,
//   correct_location: { name: "Stauffer", latitude: ..., longitude: ... }
// }

// 3. Display score and show correct location on map
```

### Loading Leaderboard

```javascript
const { leaderboard, fetchLeaderboard, isLoadingLeaderboard } = useGame();

// 1. Fetch leaderboard
await fetchLeaderboard();
// ↓ calls GameContext.fetchLeaderboard()
// ↓ calls gameApi.getLeaderboard()
// ↓ sets leaderboard state

// 2. Component receives data
console.log(leaderboard);
// [
//   { player_name: "Alice", total_score: 12450, guesses: 3, ... },
//   { player_name: "Bob", total_score: 11200, guesses: 3, ... }
// ]
```

## Environment Setup

### .env File

```
REACT_APP_API_URL=http://localhost:5001/api
```

This must be in the root of the q-guessr folder.

### Starting the App

1. **Start backend** (in `backend/` folder):
   ```bash
   npm start
   ```

2. **Start frontend** (in project root):
   ```bash
   npm start
   ```

3. **Verify connection**:
   - Check browser console for errors
   - Verify `REACT_APP_API_URL` is correct
   - Test with network tab in DevTools

## Error Handling

All API methods use consistent error handling:

```javascript
try {
  const location = await gameApi.getRandomLocation();
} catch (error) {
  console.error(error.message);  // "Failed to load location"
  console.error(error.status);   // 404, 500, etc
}
```

The GameContext automatically manages errors and provides:
```javascript
const { error, clearError } = useGame();
```

## Testing the API Layer

### Quick Test in Console

```javascript
// Import the service
import gameApi from './src/services/gameApi';

// Test getting a location
const location = await gameApi.getRandomLocation();
console.log(location);

// Test leaderboard
const leaderboard = await gameApi.getLeaderboard();
console.log(leaderboard);
```

### Ensure Backend is Running

```bash
# Backend should be running on port 5001
curl http://localhost:5001/api/health
# Should return: { status: "ok", timestamp: "..." }
```

## Next Steps

The API layer is complete and ready for UI components:
1. ✅ API Service (gameApi.js)
2. ✅ State Management (GameContext)
3. ✅ Configuration (config.js)
4. ✅ Map Hook (useGameMap.js)
5. ⬜ UI Components (to be built)
   - PlayerNameScreen
   - GameScreen with map
   - ResultScreen
   - LeaderboardScreen

## Related Documentation

- `src/services/README.md` - API service details
- `src/context/README.md` - Context API details
- `../backend/README.md` - Backend setup and endpoints
