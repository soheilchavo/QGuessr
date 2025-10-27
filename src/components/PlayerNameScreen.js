import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import '../styles/PlayerNameScreen.css';

/**
 * PlayerNameScreen - Initial screen where player enters their name
 */
function PlayerNameScreen() {
  const { playerName: savedName, startGame, error, clearError } = useGame();
  const [name, setName] = useState(savedName || '');
  const [isLoading, setIsLoading] = useState(false);

  // Auto-focus input
  const inputRef = React.useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleStart = async () => {
    if (!name.trim()) {
      clearError();
      return;
    }

    setIsLoading(true);
    const success = await startGame(name);
    setIsLoading(false);

    if (success) {
      // Game context handles navigation by setting gameStarted = true
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && name.trim()) {
      handleStart();
    }
  };

  return (
    <div className="player-name-screen">
      <div className="name-card">
        <div className="logo-section">
          <img src="/Logo.png" alt="Q-Guessr" className="welcome-logo" />
        </div>

        <div className="input-section">
          <label htmlFor="player-name">Enter your name (for the leaderboard)</label>
          <input
            ref={inputRef}
            id="player-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter your name..."
            maxLength="30"
            disabled={isLoading}
            className="name-input"
          />
        </div>

        {error && (
          <div className="error-message">
            <span>{error}</span>
            <button
              className="error-close"
              onClick={clearError}
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}

        <button
          className="start-button"
          onClick={handleStart}
          disabled={!name.trim() || isLoading}
        >
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Loading...
            </>
          ) : (
            'Start Game'
          )}
        </button>

        <div className="info-section">
          <h3>How to Play</h3>
          <ul>
            <li>You get a photo from somewhere on campus</li>
            <li>Guess where you think it is on the map</li>
            <li>Get a score based on your accuracy</li>
            <li>See your legend grow in the leaderboard</li>
          </ul>
        </div>

        <h2 className="projects-text">Interested in my other projects?</h2>
        <a className="projects-link-text" href="https://www.github.com/soheilchavo" target="_blank">Click here</a>
      </div>
    </div>
  );
}

export default PlayerNameScreen;
