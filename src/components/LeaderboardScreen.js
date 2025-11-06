import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { formatScore, formatDistance } from '../config';
import '../styles/LeaderboardScreen.css';

/**
 * LeaderboardScreen - Shows leaderboard for current game mode
 * Supports switching between Essential 50 and Random mode leaderboards
 */
function LeaderboardScreen({ onBack, onReturnHome }) {
  const { leaderboard, isLoadingLeaderboard, fetchLeaderboard, playerName, gameMode, sessionStartTime } = useGame();
  const [selectedMode, setSelectedMode] = useState(gameMode);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    fetchLeaderboard(selectedMode);
  }, [selectedMode, fetchLeaderboard]);

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (sessionStartTime) {
        const elapsed = Math.floor((new Date() - sessionStartTime) / 1000);
        setElapsedTime(elapsed);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${minutes}:${String(secs).padStart(2, '0')}`;
  };

  const getMedalEmoji = (rank) => {
    if (rank === 0) return '🥇';
    if (rank === 1) return '🥈';
    if (rank === 2) return '🥉';
    return '';
  };

  const getCurrentPlayerRank = () => {
    return leaderboard.findIndex((p) => p.player_name === playerName);
  };

  const currentRank = getCurrentPlayerRank();
  const modeTitle = selectedMode === 1 ? 'The Essential 50' : 'Random';

  const getLeaderboardLabel = () => {
    if (selectedMode === 1) {
      return 'Total Score (including time bonus)';
    } else {
      return 'Total Score (accuracy-based)';
    }
  };

  const getStatsColumn = () => {
    if (selectedMode === 1) {
      return (
        <>
          <div className="col-sessions">Sessions</div>
          <div className="col-avg-time">Avg Time</div>
        </>
      );
    } else {
      return (
        <>
          <div className="col-guesses">Total Guesses</div>
        </>
      );
    }
  };

  const getStatsValue = (player) => {
    if (selectedMode === 1) {
      return (
        <>
          <div className="col-sessions">{player.sessions_played || 1}</div>
          <div className="col-avg-time">{player.avg_time_seconds ? `${player.avg_time_seconds}s` : 'N/A'}</div>
        </>
      );
    } else {
      return (
        <>
          <div className="col-guesses">{player.total_guesses || 0}</div>
        </>
      );
    }
  };

  return (
    <div className="leaderboard-screen">
      <div className="leaderboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>🏆 Leaderboard</h1>
            <p className="subtitle">See how you rank against other players</p>
          </div>
          {sessionStartTime && (
            <div className="session-timer">
              <span className="timer-label">Session Time</span>
              <div className="timer-display">{formatTime(elapsedTime)}</div>
            </div>
          )}
        </div>
      </div>

      <div className="mode-tabs">
        <button
          className={`mode-tab ${selectedMode === 1 ? 'active' : ''}`}
          onClick={() => setSelectedMode(1)}
        >
          🎯 The Essential 50
        </button>
        <button
          className={`mode-tab ${selectedMode === 2 ? 'active' : ''}`}
          onClick={() => setSelectedMode(2)}
        >
          🌍 Random
        </button>
      </div>

      {isLoadingLeaderboard ? (
        <div className="loading-state">
          <div className="loading-spinner-large"></div>
          <p>Loading leaderboard...</p>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="empty-state">
          <p>No scores yet in {modeTitle}. Start playing to appear on the leaderboard!</p>
        </div>
      ) : (
        <>
          {currentRank >= 0 && (
            <div className="player-highlight">
              <div className="highlight-content">
                <span className="highlight-label">Your Rank in {modeTitle}</span>
                <div className="highlight-rank">#{currentRank + 1}</div>
                <span className="highlight-score">
                  {formatScore(leaderboard[currentRank].total_score)} pts
                </span>
              </div>
            </div>
          )}

          <div className="leaderboard-container">
            <div className={`leaderboard-table mode-${selectedMode === 1 ? 'essential50' : 'random'}`}>
              <div className="table-header">
                <div className="col-rank">Rank</div>
                <div className="col-name">Player</div>
                <div className="col-score">{getLeaderboardLabel()}</div>
                {getStatsColumn()}
                <div className="col-distance">Avg Distance</div>
              </div>

              <div className="table-body">
                {leaderboard.map((player, index) => (
                  <div
                    key={player.player_name}
                    className={`table-row ${
                      player.player_name === playerName ? 'current-player' : ''
                    }`}
                  >
                    <div className="col-rank">
                      <span className="rank-badge">
                        {getMedalEmoji(index)}
                        {index + 1}
                      </span>
                    </div>
                    <div className="col-name">{player.player_name}</div>
                    <div className="col-score">
                      <span className="score-value">{formatScore(player.total_score)}</span>
                    </div>
                    {getStatsValue(player)}
                    <div className="col-distance">
                      {formatDistance(Math.round(player.avg_distance))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="leaderboard-stats">
            <div className="stat-item">
              <span className="stat-label">Players</span>
              <span className="stat-value">{leaderboard.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Leader</span>
              <span className="stat-value">{leaderboard[0]?.player_name || 'N/A'}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Top Score</span>
              <span className="stat-value">{formatScore(leaderboard[0]?.total_score || 0)}</span>
            </div>
          </div>
        </>
      )}

      <div className="leaderboard-actions">
        <button className="btn-back" onClick={onBack}>
          Back to Game
        </button>
        {onReturnHome && (
          <button className="btn-home" onClick={onReturnHome}>
            Home
          </button>
        )}
      </div>
    </div>
  );
}

export default LeaderboardScreen;
