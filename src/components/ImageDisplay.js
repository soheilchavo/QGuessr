import React from 'react';
import { getDifficultyInfo } from '../config';
import '../styles/ImageDisplay.css';

/**
 * ImageDisplay - Shows the location photo and difficulty
 */
function ImageDisplay({ location, isLoading, showDifficulty = true }) {
  if (isLoading) {
    return (
      <div className="image-display">
        <div className="image-placeholder">
          <div className="loading-spinner"></div>
          <p>Loading location...</p>
        </div>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="image-display">
        <div className="image-placeholder">
          <p>No location available</p>
        </div>
      </div>
    );
  }

  const difficultyInfo = getDifficultyInfo(location.difficulty);

  return (
    <div className="image-display">
      <div className="image-container">
        <img
          src={location.image_url}
          alt={location.name}
          className="location-image"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23333" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" fill="%23999" text-anchor="middle" dy=".3em" font-size="18"%3EImage not found%3C/text%3E%3C/svg%3E';
          }}
        />

        {showDifficulty && (
          <div className="difficulty-badge">
            <span className="difficulty-label">Difficulty</span>
            <div
              className="difficulty-indicator"
              style={{ backgroundColor: difficultyInfo.color }}
            >
              <span className="difficulty-level">{location.difficulty}/10</span>
              <span className="difficulty-name">{difficultyInfo.label}</span>
            </div>
          </div>
        )}
      </div>

      <div className="image-info">
        <p className="instruction">
          Look at this photo from Queen's campus. Can you guess where it's from?
        </p>
      </div>
    </div>
  );
}

export default ImageDisplay;
