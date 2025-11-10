import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import gameApi from '../services/gameApi';
import '../styles/PlayerNameScreen.css';

/**
 * PlayerNameScreen - Initial screen where player enters their name
 */
function PlayerNameScreen() {
  const { playerName: savedName, selectGameMode, error, clearError } = useGame();
  const [name, setName] = useState(savedName || '');
  const [isLoading, setIsLoading] = useState(false);
  const [gameModeHovered, setGameModeHovered] = useState();
  const [selectedMode, setSelectedMode] = useState();
  const [nameValidation, setNameValidation] = useState({ isValid: null, bannedWord: null, isChecking: false });

  // Auto-focus input
  const inputRef = React.useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
    setGameModeHovered(0);
  }, []);

  // Validate player name when it changes
  useEffect(() => {
    const validateName = async () => {
      if (!name.trim()) {
        setNameValidation({ isValid: null, bannedWord: null, isChecking: false });
        return;
      }

      setNameValidation(prev => ({ ...prev, isChecking: true }));
      try {
        const result = await gameApi.validatePlayerName(name);
        setNameValidation({
          isValid: result.isValid,
          bannedWord: result.bannedWord || null,
          isChecking: false
        });
      } catch (err) {
        console.error('Error validating name:', err);
        // On error, allow the name (assume valid)
        setNameValidation({ isValid: true, bannedWord: null, isChecking: false });
      }
    };

    // Debounce validation - wait 500ms after user stops typing
    const debounceTimer = setTimeout(validateName, 500);
    return () => clearTimeout(debounceTimer);
  }, [name]);

  const handleModeHover = (modeId) => {
    setGameModeHovered(modeId);
  };

  const handleModeSelect = async (modeId) => {
    if (!name.trim()) {
      return;
    }

    // Check if name is valid before allowing game to start
    if (!nameValidation.isValid) {
      return;
    }

    setIsLoading(true);
    const success = await selectGameMode(name, modeId);
    setIsLoading(false);

    if (success) {
      // Game context handles navigation by setting gameStarted = true
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && name.trim()) {
      handleModeSelect(1); // Default to Essential 50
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
            className={`name-input ${
              name.trim() === '' ? '' :
              nameValidation.isValid === null ? 'checking' :
              nameValidation.isValid ? 'valid' : 'invalid'
            }`}
          />
        </div>

        {nameValidation.bannedWord && !nameValidation.isValid && (
          <div className="banned-word-message">
            <span>⚠️ This name contains inappropriate content and cannot be used.</span>
            <button
              className="error-close"
              onClick={() => setNameValidation({ isValid: null, bannedWord: null, isChecking: false })}
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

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

        <div className="mode-buttons">
          <button
            className={`mode-button essential ${selectedMode === 1 ? 'selected' : ''}`}
            onClick={() => setSelectedMode(1)}
            onMouseEnter={() => handleModeHover(1)}
            onMouseLeave={() => handleModeHover(0)}
            disabled={!name.trim() || isLoading || nameValidation.isValid === false}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Loading...
              </>
            ) : (
              'Essential 50'
            )}
          </button>
          <button
            className={`mode-button random ${selectedMode === 2 ? 'selected' : ''}`}
            onClick={() => setSelectedMode(2)}
            onMouseEnter={() => handleModeHover(2)}
            onMouseLeave={() => handleModeHover(0)}
            disabled={!name.trim() || isLoading || nameValidation.isValid === false}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Loading...
              </>
            ) : (
              'Random'
            )}
          </button>
        </div>

        <div className="mode-tooltip">
          {["Pick a game mode to start",
            "The most iconic spots on campus.",
            "Random street-views from around campus"][gameModeHovered || selectedMode || 0]}
        </div>

        {selectedMode && (
          <button
            className="play-button"
            onClick={() => handleModeSelect(selectedMode)}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Starting...
              </>
            ) : (
              'Play'
            )}
          </button>
        )}

        <div className="info-section">
          <h3>How to Play</h3>
          <ul>
            <li>You get a photo from somewhere on campus</li>
            <li>Guess where you think it is on the map</li>
            <li>Get a score based on your accuracy</li>
            <li>See score on the leaderboard</li>
          </ul>
        </div>

        <h2 className="projects-text">Interested in my other projects?</h2>
        <a className="projects-link-text" href="https://www.github.com/soheilchavo" target="_blank" rel="noreferrer">Click here</a>
      </div>
    </div>
  );
}

export default PlayerNameScreen;
