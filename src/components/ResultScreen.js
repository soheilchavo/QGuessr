import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import MapComponent from './MapComponent';
import { formatDistance, formatScore, getDifficultyInfo } from '../config';
import '../styles/ResultScreen.css';

/**
 * ResultScreen - Shows score breakdown and correct location
 */
function ResultScreen({ onNext, onShowLeaderboard }) {
  const { lastResult, fetchNextLocation, playerName } = useGame();
  const [isLoadingNext, setIsLoadingNext] = useState(false);
  const mapRef = useRef(null);

  // Show the correct location on map when result appears
  useEffect(() => {
    if (lastResult && mapRef.current) {
      mapRef.current.showCorrectLocation(
        lastResult.correct_location.latitude,
        lastResult.correct_location.longitude,
        lastResult.correct_location.name
      );
    }
  }, [lastResult]);

  const handleNext = async () => {
    setIsLoadingNext(true);
    await fetchNextLocation();
    setIsLoadingNext(false);
    onNext();
  };

  if (!lastResult) {
    return (
      <div className="result-screen">
        <div className="result-placeholder">No result available</div>
      </div>
    );
  }

  const difficultyInfo = getDifficultyInfo(lastResult.correct_location.difficulty);
  const accuracy = Math.max(0, 100 - (lastResult.actual_distance_meters / 10));

  // Format time spent in MM:SS format
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  // Show guessed location on map unless accuracy is extremely high (99%+)
  // This lets users compare their guess with the correct location almost always
  const shouldShowGuessedLocation = accuracy < 99 && lastResult.guessed_location;

  return (
    <div className="result-screen">
      <div className="result-header">
        <h2>Round Complete!</h2>
        <p className="player-name">Player: {playerName}</p>
      </div>

      <div className="result-content">
        <div className="score-section">
          <div className="score-display">
            <div className="score-number">{formatScore(lastResult.score)}</div>
            <div className="score-label">Points</div>
          </div>

          <div className="score-breakdown">
            <div className="breakdown-item">
              <span className="label">Base Score:</span>
              <span className="value">{formatScore(lastResult.baseScore)}</span>
            </div>
            <div className="breakdown-item">
              <span className="label">Difficulty Multiplier:</span>
              <span className="value">{lastResult.multiplier}×</span>
            </div>
            <div className="breakdown-item">
              <span className="label">Distance:</span>
              <span className="value">{formatDistance(lastResult.actual_distance_meters)}</span>
            </div>
            <div className="breakdown-item">
              <span className="label">Accuracy:</span>
              <span className="value">{Math.round(accuracy)}%</span>
            </div>
            <div className="breakdown-item">
              <span className="label">Time:</span>
              <span className="value">{formatTime(lastResult.time_spent_seconds)}</span>
            </div>
          </div>
        </div>

        <div className="location-section">
          <div className="location-info">
            <h3>{lastResult.correct_location.name}</h3>
            <div className="difficulty-info">
              <span
                className="difficulty-dot"
                style={{ backgroundColor: difficultyInfo.color }}
              ></span>
              <span className="difficulty-text">{difficultyInfo.label}</span>
            </div>
            <p className="coordinates">
              Lat: {lastResult.correct_location.latitude ? lastResult.correct_location.latitude.toFixed(8) : 'N/A'}°
              <br />
              Lon: {lastResult.correct_location.longitude ? lastResult.correct_location.longitude.toFixed(8) : 'N/A'}°
            </p>
          </div>

          <div className="map-display">
            <MapComponent
              ref={mapRef}
              showCorrectLocation={lastResult.correct_location}
              guessedLocation={shouldShowGuessedLocation ? lastResult.guessed_location : null}
            />
          </div>
        </div>
      </div>

      <div className="result-actions">
        <button className="btn-next" onClick={handleNext} disabled={isLoadingNext}>
          {isLoadingNext ? (
            <>
              <span className="loading-spinner-small"></span>
              Loading Next...
            </>
          ) : (
            'Next Round'
          )}
        </button>

        <button className="btn-leaderboard" onClick={onShowLeaderboard}>
          View Leaderboard
        </button>
      </div>

      <div className="accuracy-meter">
        <div className="meter-fill" style={{ width: `${accuracy}%` }}></div>
        <span className="meter-label">
          {accuracy > 90 ? 'Perfect!' : accuracy > 70 ? 'Great!' : 'Keep Trying!'}
        </span>
      </div>
    </div>
  );
}

export default ResultScreen;
