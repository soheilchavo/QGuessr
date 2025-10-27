import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CAMPUS_BOUNDS } from '../config';

/**
 * Custom hook for managing the game map
 * Creates and manages a Leaflet map with Queen's campus boundaries
 */
export const useGameMap = (containerRef, onLocationSelected) => {
  const mapRef = useRef(null);
  const guessMarkerRef = useRef(null);
  const correctMarkerRef = useRef(null);
  const lineRef = useRef(null);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [isMapReady, setIsMapReady] = useState(false);

  /**
   * Initialize the map
   */
  useEffect(() => {
    if (!containerRef?.current || mapRef.current) {
      return;
    }

    // Calculate map center
    const centerLat = (CAMPUS_BOUNDS.north + CAMPUS_BOUNDS.south) / 2;
    const centerLon = (CAMPUS_BOUNDS.east + CAMPUS_BOUNDS.west) / 2;

    // Create map
    const map = L.map(containerRef.current, {
      center: [centerLat, centerLon],
      zoom: 16,
      minZoom: 14,
      maxZoom: 18,
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add campus boundary rectangle
    const bounds = L.latLngBounds(
      [CAMPUS_BOUNDS.south, CAMPUS_BOUNDS.west],
      [CAMPUS_BOUNDS.north, CAMPUS_BOUNDS.east]
    );

    L.rectangle(bounds, {
      color: '#db5461',
      weight: 3,
      opacity: 0.6,
      fill: false,
      dashArray: '5, 5',
    }).addTo(map);

    mapRef.current = map;
    setIsMapReady(true);

    // Cleanup on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [containerRef]);

  /**
   * Handle map click to select a location
   */
  useEffect(() => {
    if (!mapRef.current || !isMapReady) {
      return;
    }

    const handleMapClick = (e) => {
      const { lat, lng } = e.latlng;
      setSelectedCoords({ lat, lon: lng });

      // Remove old marker if exists
      if (guessMarkerRef.current) {
        guessMarkerRef.current.remove();
      }

      // Add new marker
      const marker = L.marker([lat, lng], {
        icon: L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        }),
      })
        .bindPopup(`Your guess<br>Lat: ${lat.toFixed(4)}<br>Lon: ${lng.toFixed(4)}`)
        .addTo(mapRef.current)
        .openPopup();

      guessMarkerRef.current = marker;

      // Call callback if provided
      if (onLocationSelected) {
        onLocationSelected(lat, lng);
      }
    };

    mapRef.current.on('click', handleMapClick);

    return () => {
      mapRef.current?.off('click', handleMapClick);
    };
  }, [isMapReady, onLocationSelected]);

  /**
   * Show the correct location on the map
   */
  const showCorrectLocation = (lat, lon, locationName) => {
    if (!mapRef.current) {
      return;
    }

    // Remove old correct marker if exists
    if (correctMarkerRef.current) {
      correctMarkerRef.current.remove();
    }

    // Add correct location marker
    const marker = L.marker([lat, lon], {
      icon: L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
    })
      .bindPopup(`${locationName}<br>Lat: ${lat.toFixed(4)}<br>Lon: ${lon.toFixed(4)}`)
      .addTo(mapRef.current)
      .openPopup();

    correctMarkerRef.current = marker;

    // Draw line between guess and correct location if guess exists
    if (selectedCoords) {
      if (lineRef.current) {
        lineRef.current.remove();
      }

      const line = L.polyline(
        [
          [selectedCoords.lat, selectedCoords.lon],
          [lat, lon],
        ],
        {
          color: '#db5461',
          weight: 2,
          opacity: 0.7,
          dashArray: '5, 5',
        }
      ).addTo(mapRef.current);

      lineRef.current = line;
    }

    // Fit map to show both markers if both exist
    if (guessMarkerRef.current && correctMarkerRef.current) {
      const group = L.featureGroup([guessMarkerRef.current, correctMarkerRef.current]);
      mapRef.current.fitBounds(group.getBounds(), { padding: [50, 50] });
    }
  };

  /**
   * Clear the map of all markers and lines
   */
  const clearMap = () => {
    if (guessMarkerRef.current) {
      guessMarkerRef.current.remove();
      guessMarkerRef.current = null;
    }
    if (correctMarkerRef.current) {
      correctMarkerRef.current.remove();
      correctMarkerRef.current = null;
    }
    if (lineRef.current) {
      lineRef.current.remove();
      lineRef.current = null;
    }
    setSelectedCoords(null);
  };

  /**
   * Reset map to initial view
   */
  const resetMapView = () => {
    if (!mapRef.current) {
      return;
    }

    const centerLat = (CAMPUS_BOUNDS.north + CAMPUS_BOUNDS.south) / 2;
    const centerLon = (CAMPUS_BOUNDS.east + CAMPUS_BOUNDS.west) / 2;
    mapRef.current.setView([centerLat, centerLon], 16);
  };

  return {
    isMapReady,
    selectedCoords,
    clearMap,
    resetMapView,
    showCorrectLocation,
  };
};
