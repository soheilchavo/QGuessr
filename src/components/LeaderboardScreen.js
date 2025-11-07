import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { formatScore, formatDistance } from '../config';
import '../styles/LeaderboardScreen.css';

/**
 * LeaderboardScreen - Shows leaderboard for current game mode
 * Supports switching between Essential 50 and Random mode leaderboards
 */
function LeaderboardScreen({ onBack, onReturnHome }) {
  const { leaderboard, isLoadingLeaderboard, fetchLeaderboard, playerName, gameMode } = useGame();
  const [essential50Board, setEssential50Board] = useState([]);
  const [randomBoard, setRandomBoard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadBothLeaderboards = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchLeaderboard(1).then(data => setEssential50Board(data || [])),
        fetchLeaderboard(2).then(data => setRandomBoard(data || []))
      ]);
      setIsLoading(false);
    };
    loadBothLeaderboards();
  }, [fetchLeaderboard]);

  const getMedalEmoji = (rank) => {
    if (rank === 0) return '🥇';
    if (rank === 1) return '🥈';
    if (rank === 2) return '🥉';
    return '';
  };

  const calculateAccuracy = (avgDistance) => {
    return Math.max(0, Math.round(100 - (avgDistance / 10)));
  };

  const getCurrentPlayerRank = (board) => {
    return board.findIndex((p) => p.player_name === playerName);
  };

  const renderLeaderboardBoard = (board, mode, title) => {
    const modeLabel = mode === 1 ? 'Total Score (including time bonus)' : 'Total Score (accuracy-based)';
    const currentRank = getCurrentPlayerRank(board);

    if (isLoading) {
      return (
        <div className="leaderboard-board">
          <div className="board-title">{title}</div>
          <div className="loading-state">
            <div className="loading-spinner-large"></div>
            <p>Loading...</p>
          </div>
        </div>
      );
    }

    if (board.length === 0) {
      return (
        <div className="leaderboard-board">
          <div className="board-title">{title}</div>
          <div className="empty-state">
            <p>No scores yet. Start playing to appear on the leaderboard!</p>
          </div>
        </div>
      );
    }

    return (
      <div className="leaderboard-board">
        <div className="board-title">{title}</div>

        {currentRank >= 0 && (
          <div className="player-highlight">
            <div className="highlight-content">
              <span className="highlight-label">Your Rank </span>
              <div className="highlight-rank">#{currentRank + 1}</div>
              <span className="highlight-label">in {title}</span>
              <span className="highlight-score">
                ({formatScore(board[currentRank].total_score)} pts)
              </span>
            </div>
          </div>
        )}

        <div className="leaderboard-container">
          <div className={`leaderboard-table mode-${mode === 1 ? 'essential50' : 'random'}`}>
            <div className="table-header">
              <div className="col-rank">Rank</div>
              <div className="col-name">Player</div>
              <div className="col-score">{modeLabel}</div>
              <div className="col-avg-accuracy">Avg Accuracy</div>
              {mode === 1 ? (
                <div className="col-avg-time">Avg Time</div>
              ) : (
                <div className="col-guesses">Total Guesses</div>
              )}
              <div className="col-distance">Avg Distance</div>
            </div>

            <div className="table-body">
              {board.map((player, index) => (
                <div
                  key={player.player_name}
                  className={`table-row ${player.player_name === playerName ? 'current-player' : ''}`}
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
                  <div className="col-avg-accuracy">{calculateAccuracy(player.avg_distance)}%</div>
                  {mode === 1 ? (
                    <div className="col-avg-time">{player.avg_time_seconds ? `${player.avg_time_seconds}s` : 'N/A'}</div>
                  ) : (
                    <div className="col-guesses">{player.total_guesses || 0}</div>
                  )}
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
            <span className="stat-value">{board.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Leader</span>
            <span className="stat-value">{board[0]?.player_name || 'N/A'}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Top Score</span>
            <span className="stat-value">{formatScore(board[0]?.total_score || 0)}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="leaderboard-screen">
      <div className="leaderboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Leaderboard</h1>
            <p className="subtitle">Scroll to compare game modes</p>
          </div>
        </div>
      </div>

      <div className="leaderboard-scroll-container">
        {renderLeaderboardBoard(essential50Board, 1, 'The Essential 50')}
        {renderLeaderboardBoard(randomBoard, 2, 'Random')}
      </div>

      <div className="leaderboard-actions">
        <button className="btn-back" onClick={onBack}>
          Back to Game
        </button>
        {onReturnHome && (
          <button className="btn-home" onClick={onReturnHome}>
            Switch Modes
          </button>
        )}
      </div>
    </div>
  );
}

export default LeaderboardScreen;
