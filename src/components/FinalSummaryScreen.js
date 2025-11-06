import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import '../styles/FinalSummaryScreen.css';

/**
 * FinalSummaryScreen - Shows final session statistics and options
 */
function FinalSummaryScreen({ onViewLeaderboard, onPlayAgain }) {
  const { gameMode, sessionScores, sessionStartTime, playerName, endSession } = useGame();

  useEffect(() => {
    const finalizeSession = async () => {
      try {
        await endSession();
      } catch (err) {
        console.error('Error ending session:', err);
      }
    };

    finalizeSession();
  }, [endSession]);

  const totalScore = sessionScores.reduce((sum, s) => sum + (s.score || 0), 0);
  const avgDistance =
    sessionScores.length > 0
      ? Math.round(
          sessionScores.reduce((sum, s) => sum + (s.distance || 0), 0) / sessionScores.length
        )
      : 0;
  const bestScore = sessionScores.length > 0 ? Math.max(...sessionScores.map(s => s.score || 0)) : 0;
  const totalTime = sessionStartTime
    ? Math.round((new Date() - sessionStartTime) / 1000)
    : 0;

  const avgTime = sessionScores.length > 0 ? Math.round(totalTime / sessionScores.length) : 0;

  const modeTitle = gameMode === 1 ? 'The Essential 50' : 'Random';

  return (
    <div className="final-summary-screen">
      <div className="container">
        <div className="header">
          <div className="mode-badge">
            {modeTitle}
          </div>
          <h1>Session Complete</h1>
          <p className="player-name">{playerName}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card score">
            <div className="stat-label">Final Score</div>
            <div className="stat-value">{totalScore.toLocaleString()}</div>
          </div>

          <div className="stat-card rounds">
            <div className="stat-label">Rounds Played</div>
            <div className="stat-value">{sessionScores.length}</div>
          </div>

          <div className="stat-card time">
            <div className="stat-label">Total Time</div>
            <div className="stat-value">
              {Math.floor(totalTime / 60)}:{String(totalTime % 60).padStart(2, '0')}
            </div>
          </div>

          <div className="stat-card accuracy">
            <div className="stat-label">Best Round</div>
            <div className="stat-value">{bestScore.toLocaleString()}</div>
          </div>

          <div className="stat-card distance">
            <div className="stat-label">Avg Distance</div>
            <div className="stat-value">{avgDistance}m</div>
          </div>

          {gameMode === 1 && (
            <div className="stat-card time-per-round">
              <div className="stat-label">Avg Time/Round</div>
              <div className="stat-value">{avgTime}s</div>
            </div>
          )}
        </div>

        <div className="performance-breakdown">
          <h3>Round-by-Round Breakdown</h3>
          <div className="rounds-list">
            {sessionScores.slice(0, 10).map((score, idx) => (
              <div key={idx} className="round-item">
                <div className="round-number">Round {idx + 1}</div>
                <div className="round-location">{score.correct_location?.name || 'Location'}</div>
                <div className="round-distance">{Math.round(score.distance)}m</div>
                <div className="round-score">{score.score.toLocaleString()}</div>
              </div>
            ))}
            {sessionScores.length > 10 && (
              <div className="round-item more">
                <span>+{sessionScores.length - 10} more rounds</span>
              </div>
            )}
          </div>
        </div>

        <div className="action-buttons">
          <button className="btn btn-leaderboard" onClick={onViewLeaderboard}>
            View Leaderboard
          </button>
          <button className="btn btn-play-again" onClick={onPlayAgain}>
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

export default FinalSummaryScreen;
