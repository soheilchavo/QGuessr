import React, { useRef, useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import MapComponent from './MapComponent';
import ImageDisplay from './ImageDisplay';
import '../styles/GameScreen.css';

/**
 * GameScreen - Main game interface with image and map
 */
function GameScreen({ onShowResult, onShowLeaderboard, onSwitchModes }) {
  const { currentLocation, isLoadingLocation, submitGuess, isSubmittingGuess, error, gameMode, roundStartTime, clearRoundTimer } =
    useGame();
  const mapRef = useRef(null);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const handleLocationSelected = (lat, lon) => {
    setSelectedCoords({ lat, lon });
  };

  // Update timer every 10ms to include milliseconds
  useEffect(() => {
    // Reset timer when no round has started
    if (!roundStartTime) {
      setElapsedTime(0);
      return;
    }

    const interval = setInterval(() => {
      const elapsedMs = new Date() - roundStartTime;
      setElapsedTime(elapsedMs);
    }, 10);

    return () => clearInterval(interval);
  }, [roundStartTime]);

  const formatTime = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = Math.floor((milliseconds % 1000) / 10); // Convert to centiseconds (0-99)
    return `${minutes}:${String(seconds).padStart(2, '0')}:${String(ms).padStart(2, '0')}`;
  };

  const handleSubmitGuess = async () => {
    if (!selectedCoords) return;

    // For random mode, pass the actual location coordinates
    const actualLat = gameMode === 2 ? currentLocation?.latitude : undefined;
    const actualLon = gameMode === 2 ? currentLocation?.longitude : undefined;

    const result = await submitGuess(
      selectedCoords.lat,
      selectedCoords.lon,
      actualLat,
      actualLon
    );
    if (result) {
      // Result was successfully submitted, show result screen
      onShowResult();
    }
  };

  const handleClearGuess = () => {
    setSelectedCoords(null);
    if (mapRef.current?.clearMap) {
      mapRef.current.clearMap();
    }
  };

  // Handle navigation - only clear timer when switching modes, not when going to leaderboard
  const handleSwitchModes = () => {
    clearRoundTimer();
    onSwitchModes();
  };

  return (
    <div className="game-screen">
      <div className="game-header">
        <div className="header-top">
          <div className="logo-small">
            <img src="/Logo.png" alt="Q-Guessr" className="logo-mini" />
          </div>
          <div className="guess-timer">
            <span className="timer-display">{formatTime(elapsedTime)}</span>
          </div>
          <div className="header-buttons">
            <button
              className="btn-switch-mode-header"
              onClick={handleSwitchModes}
              title="Return to mode selection"
            >
              Switch Modes
            </button>
            <button className="leaderboard-btn-small" onClick={onShowLeaderboard}>
              Leaderboard
            </button>
          </div>
        </div>
      </div>

      <div className="game-content">
        <div className="location-section">
          <ImageDisplay location={currentLocation} isLoading={isLoadingLocation} showDifficulty={gameMode === 1} />
        </div>

        <div className="map-section">
          <MapComponent ref={mapRef} onLocationSelected={handleLocationSelected} />
        </div>
      </div>

      <div className="game-actions">
        {error && (
          <div className="error-banner">
            <span>{error}</span>
          </div>
        )}

        <div className="buttons-container">
          <button
            className="btn-submit"
            onClick={handleSubmitGuess}
            disabled={!selectedCoords || isSubmittingGuess}
          >
            {isSubmittingGuess ? (
              <>
                <span className="loading-spinner-small"></span>
                Submitting...
              </>
            ) : selectedCoords ? (
              'Submit Guess'
            ) : (
              'Select Location First'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GameScreen;
