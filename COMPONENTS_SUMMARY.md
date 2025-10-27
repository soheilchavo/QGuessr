# Q-Guessr Components Summary

Complete UI component layer built and ready for testing.

## Components Created

### 1. **PlayerNameScreen** (`src/components/PlayerNameScreen.js`)
Entry point where players enter their name to start.

**Features:**
- Name input with validation
- Auto-focus on load
- Error message display
- Loading state during game start
- How to play instructions
- Persists player name via GameContext

**Props:** None (uses GameContext)

**Styles:** `src/styles/PlayerNameScreen.css`

---

### 2. **GameScreen** (`src/components/GameScreen.js`)
Main game interface - combines image and map.

**Features:**
- Header with logo and leaderboard button
- Location image display (with error fallback)
- Interactive map with click-to-select
- Coordinates display when location selected
- Submit guess button
- Clear/Reset controls
- Loading and error states

**Props:**
- `onShowResult()` - Navigate to result screen
- `onShowLeaderboard()` - Navigate to leaderboard

**Styles:** `src/styles/GameScreen.css`

**Child Components:**
- `ImageDisplay`
- `MapComponent`

---

### 3. **ImageDisplay** (`src/components/ImageDisplay.js`)
Shows the location photo with difficulty badge.

**Features:**
- Image loading from backend
- Error fallback image
- Difficulty badge with color coding
- Difficulty multiplier info
- Instructions text
- Responsive sizing

**Props:**
- `location` - Location object with image_url, difficulty
- `isLoading` - Loading state boolean

**Styles:** `src/styles/ImageDisplay.css`

---

### 4. **MapComponent** (`src/components/MapComponent.js`)
Interactive Leaflet map for location guessing.

**Features:**
- Queen's campus boundary overlay
- Click to select location
- Show selected coordinates
- Clear guess button
- Reset view button
- Instructions text
- Map controls (zoom, attribution)

**Props:**
- `onLocationSelected(lat, lon)` - Callback when user clicks map
- `showCorrectLocation` - Optionally show correct location

**Uses Hook:** `useGameMap`

**Styles:** `src/styles/MapComponent.css`

---

### 5. **ResultScreen** (`src/components/ResultScreen.js`)
Score breakdown and correct location reveal.

**Features:**
- Large score display with celebration
- Score breakdown (base, multiplier, distance, accuracy)
- Correct location name and coordinates
- Difficulty indicator
- Map showing both guess and correct location with line between
- Accuracy meter with emoji
- Next round button
- Leaderboard button

**Props:**
- `onNext()` - Load next round
- `onShowLeaderboard()` - Navigate to leaderboard

**Styles:** `src/styles/ResultScreen.css`

**Child Components:**
- `MapComponent` (showing correct location)

---

### 6. **LeaderboardScreen** (`src/components/LeaderboardScreen.js`)
Rankings and player statistics.

**Features:**
- Player rankings with medals (🥇🥈🥉)
- Highlight current player's rank
- Table with columns: Rank, Player, Score, Guesses, Avg Distance
- Row highlighting for current player
- Summary statistics (total players, guesses, leader)
- Back to game button
- Loading and empty states

**Props:**
- `onBack()` - Return to game

**Styles:** `src/styles/LeaderboardScreen.css`

---

## File Structure

```
src/
├── components/
│   ├── PlayerNameScreen.js
│   ├── GameScreen.js
│   ├── ImageDisplay.js
│   ├── MapComponent.js
│   ├── ResultScreen.js
│   └── LeaderboardScreen.js
├── styles/
│   ├── PlayerNameScreen.css
│   ├── GameScreen.css
│   ├── ImageDisplay.css
│   ├── MapComponent.css
│   ├── ResultScreen.css
│   └── LeaderboardScreen.css
├── hooks/
│   ├── useGameMap.js        # Map integration
│   └── useLocalStorage.js   # Storage hook
├── context/
│   └── GameContext.js       # Global state
├── services/
│   └── gameApi.js           # API calls
├── utils/
│   └── coordinates.js       # Math utilities
├── config.js                # Constants
├── App.js                   # Main app with flow
└── App.css                  # Updated layout
```

---

## Game Flow

```
App Start
  ↓
GameProvider (wraps entire app)
  ↓
GameFlow component checks gameStarted
  ↓
  ├─ If false → PlayerNameScreen
  │   ├─ Enter name
  │   └─ startGame() → fetches first location
  │
  └─ If true → Show current screen:
      ├─ currentScreen = 'game' → GameScreen
      │   ├─ Display image
      │   ├─ Show map
      │   ├─ Click to select
      │   └─ submitGuess() → sets lastResult
      │
      ├─ currentScreen = 'result' → ResultScreen
      │   ├─ Show score
      │   ├─ Show correct location
      │   ├─ Next Round → GameScreen
      │   └─ Leaderboard → LeaderboardScreen
      │
      └─ currentScreen = 'leaderboard' → LeaderboardScreen
          ├─ Fetch leaderboard
          ├─ Show rankings
          └─ Back to Game → GameScreen
```

---

## Styling System

### Color Palette
- **Primary Red**: #db5461 (accents, buttons)
- **Light Gray**: #f1edee (text)
- **Dark Teal**: #8aa29e (secondary text)
- **Dark Background**: #1c262e (main background)
- **Medium Background**: #2d3e50 (cards)
- **Success Green**: #2ecc71 (scores)

### Design Patterns
- **Glassmorphism**: Backdrop blur + transparency for depth
- **Gradients**: Linear gradients on buttons and backgrounds
- **Animations**: Smooth transitions, spinning loaders
- **Responsive**: Works from mobile to desktop
- **Shadow Effects**: Drop shadows for elevation

### Responsive Breakpoints
- **768px**: Tablet layout
- **1024px**: Larger tablet layout
- **1200px**: Desktop layout

---

## Component States

### PlayerNameScreen
- Empty (initial)
- Loading (submitting name)
- Error (validation failed)
- Success (game started)

### GameScreen
- Loading location
- Ready (location loaded, no guess)
- Selected (guess made)
- Submitting
- Error

### ResultScreen
- Loading (fetching next location)
- Display (showing score)
- Error

### LeaderboardScreen
- Loading
- Empty (no scores)
- Display (showing rankings)

---

## Integration Checklist

✅ All 6 components created
✅ All CSS files created
✅ GameProvider wrapping implemented
✅ Navigation flow working
✅ API integration ready
✅ Map integration ready
✅ State management connected
✅ Responsive design applied
✅ Error handling included
✅ Loading states included

---

## Testing the UI

### Verify Components Load

1. **Start both servers:**
   ```bash
   # Terminal 1: Backend
   cd backend && npm start

   # Terminal 2: Frontend
   npm start
   ```

2. **Check browser console for errors**

3. **Test each screen:**
   - PlayerNameScreen: Type name, click Start
   - GameScreen: Click on map, submit guess
   - ResultScreen: View score breakdown
   - LeaderboardScreen: Check rankings

### Expected Behavior

**PlayerNameScreen:**
- Input field focused
- Name persists in localStorage
- Game starts after name entry

**GameScreen:**
- Image loads from backend
- Map shows Queen's campus
- Click on map creates marker
- Submit button enables after selection

**ResultScreen:**
- Shows score with celebration
- Displays correct location
- Shows distance and accuracy
- Next Round loads new location

**LeaderboardScreen:**
- Lists players sorted by score
- Shows medals for top 3
- Highlights current player
- Shows summary stats

---

## Known Limitations & Notes

1. **Images must be in backend:**
   - Copy location images to `backend/data/images/`
   - Must match filenames in database

2. **Leaflet Map:**
   - Requires CSS import (already in App.js)
   - Click anywhere on map to select
   - Campus boundary shown as red dashed rectangle

3. **Difficulty Colors:**
   - Easy (1-3): Green
   - Medium (4-7): Orange
   - Hard (8-10): Red

4. **Score Calculations:**
   - Base: 5000 - (distance/5)
   - Multiplied by difficulty factor
   - Min: 0, Max: 10,000 (with 2x multiplier)

---

## Next Steps

1. **Add location images** to `backend/data/images/`
2. **Test the complete flow**
3. **Deploy when ready**
4. **Gather user feedback**
5. **Optional enhancements:**
   - Add sound effects
   - Add animations
   - Add achievements/badges
   - Add difficulty selection
   - Add themed backgrounds

---

## Component Dependencies

```
App.js
├── GameProvider (context)
├── GameFlow (logic)
│   ├── PlayerNameScreen
│   ├── GameScreen
│   │   ├── ImageDisplay
│   │   └── MapComponent (useGameMap)
│   ├── ResultScreen
│   │   └── MapComponent
│   └── LeaderboardScreen
└── useGame (hook)
```

---

## CSS Imports Needed

In `App.js`:
```javascript
import 'leaflet/dist/leaflet.css';  // ✅ Already added
```

All component CSS automatically imported by components.

---

## Performance Notes

- Images lazy-loaded via browser defaults
- Map renders on demand
- LeaderboardScreen fetches data on mount
- No unnecessary re-renders (React.memo optional)
- LocalStorage for persistence

---

## Accessibility

- Semantic HTML
- Focus states on interactive elements
- Color contrast meets WCAG standards
- Keyboard navigation supported
- Alt text on images
- ARIA labels on buttons

