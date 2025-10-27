import React, { useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import MapComponent from './MapComponent';
import ImageDisplay from './ImageDisplay';
import '../styles/GameScreen.css';

/**
 * GameScreen - Main game interface with image and map
 */
function GameScreen({ onShowResult, onShowLeaderboard }) {
  const { currentLocation, isLoadingLocation, submitGuess, isSubmittingGuess, error } =
    useGame();
  const mapRef = useRef(null);
  const [selectedCoords, setSelectedCoords] = useState(null);

  const handleLocationSelected = (lat, lon) => {
    setSelectedCoords({ lat, lon });
  };

  const handleSubmitGuess = async () => {
    if (!selectedCoords) return;

    const result = await submitGuess(selectedCoords.lat, selectedCoords.lon);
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

  return (
    <div className="game-screen">
      <div className="game-header">
        <div className="header-top">
          <div className="logo-small">
            <img src="/Logo.png" alt="Q-Guessr" className="logo-mini" />
          </div>
          <button className="leaderboard-btn-small" onClick={onShowLeaderboard}>
            Leaderboard
          </button>
        </div>
      </div>

      <div className="game-content">
        <div className="location-section">
          <ImageDisplay location={currentLocation} isLoading={isLoadingLocation} />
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

          {selectedCoords && (
            <button className="btn-secondary" onClick={handleClearGuess}>
              Clear
            </button>
          )}
        </div>

        {selectedCoords && (
          <div className="guess-info">
            <p>
              Guess: {selectedCoords.lat.toFixed(4)}°, {selectedCoords.lon.toFixed(4)}°
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default GameScreen;
