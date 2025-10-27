import React, { useState } from 'react';
import './App.css';
import { GameProvider, useGame } from './context/GameContext';
import PlayerNameScreen from './components/PlayerNameScreen';
import GameScreen from './components/GameScreen';
import ResultScreen from './components/ResultScreen';
import LeaderboardScreen from './components/LeaderboardScreen';
import 'leaflet/dist/leaflet.css';

/**
 * Main game flow component - handles screen transitions
 */
function GameFlow() {
  const { gameStarted, lastResult } = useGame();
  const [currentScreen, setCurrentScreen] = useState('game');

  // Show name screen if game hasn't started
  if (!gameStarted) {
    return <PlayerNameScreen />;
  }

  // Game flow screens
  if (currentScreen === 'leaderboard') {
    return <LeaderboardScreen onBack={() => setCurrentScreen('game')} />;
  }

  if (currentScreen === 'result' && lastResult) {
    return (
      <ResultScreen
        onNext={() => setCurrentScreen('game')}
        onShowLeaderboard={() => setCurrentScreen('leaderboard')}
      />
    );
  }

  // Default: game screen
  return (
    <GameScreen
      onShowResult={() => setCurrentScreen('result')}
      onShowLeaderboard={() => setCurrentScreen('leaderboard')}
    />
  );
}

/**
 * App - Main application component
 */
function App() {
  return (
    <div className="App">
      <GameProvider>
        <GameFlow />
      </GameProvider>
    </div>
  );
}

export default App;
