# Game Context

Global state management for Q-Guessr using React Context API.

## GameContext

Manages all game state including:
- Player name and session
- Current location
- Game flow
- Results
- Leaderboard
- Errors

## Usage

### Setup

Wrap your app with `GameProvider`:

```javascript
import { GameProvider } from './context/GameContext';

function App() {
  return (
    <GameProvider>
      {/* Your app components */}
    </GameProvider>
  );
}
```

### Using the Hook

```javascript
import { useGame } from './context/GameContext';

function MyComponent() {
  const {
    playerName,
    gameStarted,
    currentLocation,
    lastResult,
    leaderboard,
    error,
    startGame,
    submitGuess,
    fetchNextLocation,
    fetchLeaderboard,
    endGame,
    clearError,
  } = useGame();

  // Use the game state and methods
  const handleStartGame = async () => {
    await startGame('Alice');
  };

  const handleSubmitGuess = async (lat, lon) => {
    await submitGuess(lat, lon);
  };
}
```

## Available State and Methods

### State Properties

- `playerName` (string) - Current player's name
- `gameStarted` (boolean) - Whether game is active
- `currentLocation` (object) - Current location being guessed
  - `id`, `name`, `image_url`, `image_filename`, `difficulty`
- `lastResult` (object) - Result of last guess
  - `score`, `baseScore`, `multiplier`, `actual_distance_meters`, `correct_location`
- `leaderboard` (array) - All player scores
- `error` (string) - Current error message
- `isLoadingLocation` (boolean) - Loading state for location
- `isSubmittingGuess` (boolean) - Loading state for guess submission
- `isLoadingLeaderboard` (boolean) - Loading state for leaderboard

### Methods

- `startGame(name)` - Start a new game with player name
- `endGame()` - End current game
- `fetchNextLocation()` - Get the next random location
- `submitGuess(lat, lon)` - Submit a guess and get score
- `fetchLeaderboard()` - Load the leaderboard
- `setPlayerName(name)` - Manually set player name
- `clearError()` - Clear error message

## LocalStorage

Player name is automatically persisted to localStorage and restored on app reload:
- Key: `qGuessr_playerName`

## Related Files

- `../services/gameApi.js` - API communication
- `../hooks/useGameMap.js` - Map integration
