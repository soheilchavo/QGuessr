import React from 'react';
import { useGame } from '../context/GameContext';
import '../styles/GameModeSelectionScreen.css';

/**
 * GameModeSelectionScreen - Choose between Essential 50 and Random modes
 */
function GameModeSelectionScreen({ onModeSelected }) {
  const { selectGameMode, playerName, error, clearError } = useGame();
  const [inputName, setInputName] = React.useState(playerName || '');
  const [loading, setLoading] = React.useState(false);

  const handleModeSelect = async (modeId) => {
    if (!inputName.trim()) {
      return;
    }

    setLoading(true);
    const success = await selectGameMode(inputName, modeId);
    setLoading(false);

    if (success) {
      onModeSelected();
    }
  };

  const handleNameChange = (e) => {
    setInputName(e.target.value);
    if (error) clearError();
  };

  return (
    <div className="game-mode-selection-screen">
      <div className="container">
        <div className="header">
          <h1>Select Game Mode</h1>
          <p>Choose how you want to play</p>
        </div>

        <div className="name-input-section">
          <input
            type="text"
            placeholder="Enter your name for the leaderboard"
            value={inputName}
            onChange={handleNameChange}
            disabled={loading}
            className="name-input"
          />
          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="modes-container">
          <div className="mode-card">
            <h2>The Essential 50</h2>
            <p className="mode-description">
              Play through all 40 essential campus locations in random order
            </p>
            <ul className="mode-features">
              <li>No repeated locations</li>
              <li>Time-based scoring bonus</li>
              <li>Compete on accuracy and speed</li>
              <li>Dedicated leaderboard</li>
            </ul>
            <button
              className="mode-button"
              onClick={() => handleModeSelect(1)}
              disabled={!inputName.trim() || loading}
            >
              {loading ? 'Starting...' : 'Play Essential 50'}
            </button>
          </div>

          <div className="mode-card">
            <h2>Random</h2>
            <p className="mode-description">
              Guess random locations within campus bounds
            </p>
            <ul className="mode-features">
              <li>Infinite random locations</li>
              <li>Accuracy-based scoring</li>
              <li>Play as many rounds as you want</li>
              <li>Dedicated leaderboard</li>
            </ul>
            <button
              className="mode-button"
              onClick={() => handleModeSelect(2)}
              disabled={!inputName.trim() || loading}
            >
              {loading ? 'Starting...' : 'Play Random'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GameModeSelectionScreen;
