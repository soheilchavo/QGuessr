import React, { useState } from 'react';
import './App.css';
import { GameProvider, useGame } from './context/GameContext';
import PlayerNameScreen from './components/PlayerNameScreen';
import GameScreen from './components/GameScreen';
import ResultScreen from './components/ResultScreen';
import FinalSummaryScreen from './components/FinalSummaryScreen';
import LeaderboardScreen from './components/LeaderboardScreen';
import 'leaflet/dist/leaflet.css';
import { Analytics } from "@vercel/analytics/react"

/**
 * Main game flow component - handles screen transitions
 * Flow:
 * 1. Player Name Entry (with mode selection)
 * 2. Game Loop (rounds)
 * 3. Result Screen (per round)
 * 4. Final Summary
 * 5. Leaderboard (optional)
 */
function GameFlow() {
  const { gameStarted, lastResult, resetGame } = useGame();
  const [currentScreen, setCurrentScreen] = useState('playerName');

  // Show name screen if game hasn't started
  if (!gameStarted) {
    return <PlayerNameScreen />;
  }

  const handleReturnHome = () => {
    resetGame();
    setCurrentScreen('playerName');
  };

  // Game flow screens
  if (currentScreen === 'leaderboard') {
    return (
      <LeaderboardScreen
        onBack={() => setCurrentScreen('game')}
        onReturnHome={handleReturnHome}
      />
    );
  }

  if (currentScreen === 'summary' && lastResult) {
    return (
      <FinalSummaryScreen
        onViewLeaderboard={() => setCurrentScreen('leaderboard')}
        onPlayAgain={handleReturnHome}
      />
    );
  }

  if (currentScreen === 'result' && lastResult) {
    return (
      <ResultScreen
        onNext={() => setCurrentScreen('game')}
        onShowLeaderboard={() => setCurrentScreen('leaderboard')}
        onShowSummary={() => setCurrentScreen('summary')}
      />
    );
  }

  // Default: game screen
  return (
    <GameScreen
      onShowResult={() => setCurrentScreen('result')}
      onShowLeaderboard={() => setCurrentScreen('leaderboard')}
      onShowSummary={() => setCurrentScreen('summary')}
      onSwitchModes={handleReturnHome}
    />
  );
}

/**
 * App - Main application component
 */
function App() {
  const backgroundStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundImage: 'url(/Background.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    filter: 'blur(20px)',
    opacity: 0.6,
    zIndex: -1,
  };

  return (
    <>
      <div style={backgroundStyle}></div>
      <div className="App">
        <GameProvider>
          <GameFlow />
        </GameProvider>
        <Analytics />
      </div>
    </>
  );
}

export default App;
