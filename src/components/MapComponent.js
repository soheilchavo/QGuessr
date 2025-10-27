import React, { useRef, useEffect, useState } from 'react';
import { useGameMap } from '../hooks/useGameMap';
import '../styles/MapComponent.css';

/**
 * MapComponent - Interactive Leaflet map for location guessing
 */
function MapComponent({ onLocationSelected, showCorrectLocation = null }) {
  const mapContainerRef = useRef(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // Use the map hook
  const { selectedCoords, clearMap, resetMapView, showCorrectLocation: showLocation } =
    useGameMap(mapContainerRef, onLocationSelected);

  // Show correct location when prop changes
  useEffect(() => {
    if (showCorrectLocation && isMapReady) {
      showLocation(
        showCorrectLocation.latitude,
        showCorrectLocation.longitude,
        showCorrectLocation.name
      );
    }
  }, [showCorrectLocation, isMapReady]);

  // Update ready state when map initializes
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMapReady(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="map-component">
      <div className="map-container" ref={mapContainerRef} />

      <div className="map-controls">
        {selectedCoords && (
          <div className="coordinates-display">
            <span className="coord-label">Your guess:</span>
            <span className="coord-value">
              {selectedCoords.lat.toFixed(4)}°, {selectedCoords.lon.toFixed(4)}°
            </span>
          </div>
        )}

        <div className="buttons-group">
          {selectedCoords && (
            <button className="btn-clear" onClick={clearMap} title="Clear your guess">
              Clear Guess
            </button>
          )}
          <button className="btn-reset" onClick={resetMapView} title="Reset map view">
            Reset View
          </button>
        </div>
      </div>

      <div className="map-instructions">
        {!selectedCoords ? (
          <p>Click on the map to guess the location</p>
        ) : (
          <p className="has-selection">Location selected! Ready to submit.</p>
        )}
      </div>
    </div>
  );
}

export default MapComponent;
