import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CAMPUS_BOUNDS } from '../config';

/**
 * Custom hook for managing the game map
 * Creates and manages a Leaflet map with Queen's campus boundaries
 */
export const useGameMap = (containerRef, onLocationSelected, guessedLocation = null) => {
  const mapRef = useRef(null);
  const guessMarkerRef = useRef(null);
  const correctMarkerRef = useRef(null);
  const guessTickRef = useRef(null);
  const correctTickRef = useRef(null);
  const lineRef = useRef(null);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const isMountedRef = useRef(true);

  // Store guessed location from props
  const guessedLocationRef = useRef(guessedLocation);

  // Update the ref when the prop changes
  useEffect(() => {
    guessedLocationRef.current = guessedLocation;
  }, [guessedLocation]);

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

    // Add tile layer with building names and clean style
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
      isMountedRef.current = false;
      if (mapRef.current) {
        // Stop any running animations before removing
        mapRef.current.stop();
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [containerRef]);

  /**
   * Validate and clamp coordinates to campus bounds
   */
  const validateCoordinates = (lat, lng) => {
    const clampedLat = Math.max(CAMPUS_BOUNDS.south, Math.min(CAMPUS_BOUNDS.north, lat));
    const clampedLng = Math.max(CAMPUS_BOUNDS.west, Math.min(CAMPUS_BOUNDS.east, lng));
    return { lat: clampedLat, lon: clampedLng };
  };

  /**
   * Handle map click to select a location
   */
  useEffect(() => {
    if (!mapRef.current || !isMapReady) {
      return;
    }

    const handleMapClick = (e) => {
      const { lat, lng } = e.latlng;
      // Validate and clamp coordinates to campus bounds
      const validCoords = validateCoordinates(lat, lng);
      setSelectedCoords(validCoords);

      // Remove old marker if exists
      if (guessMarkerRef.current) {
        guessMarkerRef.current.remove();
      }

      // Add new marker with validated coordinates
      const marker = L.marker([validCoords.lat, validCoords.lon], {
        icon: L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        }),
      })
        .bindPopup(`Your guess<br>Lat: ${validCoords.lat.toFixed(8)}<br>Lon: ${validCoords.lon.toFixed(8)}`)
        .addTo(mapRef.current)
        .openPopup();

      guessMarkerRef.current = marker;

      // Call callback if provided
      if (onLocationSelected) {
        onLocationSelected(validCoords.lat, validCoords.lon);
      }
    };

    mapRef.current.on('click', handleMapClick);

    return () => {
      mapRef.current?.off('click', handleMapClick);
    };
  }, [isMapReady, onLocationSelected]);

  /**
   * Create a tick mark (circle crosshair) at a location
   */
  const createTickMark = (lat, lon, color = '#db5461') => {
    // Create a circle for the tick mark
    const circle = L.circleMarker([lat, lon], {
      radius: 12,
      fillColor: 'transparent',
      color: color,
      weight: 2,
      opacity: 0.8,
    }).addTo(mapRef.current);

    // Create horizontal line
    const horizontalLine = L.polyline(
      [
        [lat, lon - 0.0008],
        [lat, lon + 0.0008],
      ],
      {
        color: color,
        weight: 2,
        opacity: 0.8,
      }
    ).addTo(mapRef.current);

    // Create vertical line
    const verticalLine = L.polyline(
      [
        [lat - 0.0008, lon],
        [lat + 0.0008, lon],
      ],
      {
        color: color,
        weight: 2,
        opacity: 0.8,
      }
    ).addTo(mapRef.current);

    return { circle, horizontalLine, verticalLine };
  };

  /**
   * Show the correct location on the map
   */
  const showCorrectLocation = (lat, lon, locationName) => {
    if (!mapRef.current) {
      return;
    }

    // Remove old correct marker and tick if exists
    if (correctMarkerRef.current) {
      correctMarkerRef.current.remove();
    }
    if (correctTickRef.current) {
      correctTickRef.current.circle.remove();
      correctTickRef.current.horizontalLine.remove();
      correctTickRef.current.verticalLine.remove();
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
      .bindPopup(`${locationName}<br>Lat: ${lat.toFixed(8)}<br>Lon: ${lon.toFixed(8)}`)
      .addTo(mapRef.current)
      .openPopup();

    correctMarkerRef.current = marker;

    // Add tick mark at correct location (green/accent color)
    const correctTick = createTickMark(lat, lon, '#2ecc71');
    correctTickRef.current = correctTick;

    // Determine which coordinates to use for the guess marker
    const guessCoords = selectedCoords || guessedLocationRef.current;

    // Draw line between guess and correct location if guess exists
    if (guessCoords) {
      if (lineRef.current) {
        lineRef.current.remove();
      }

      const line = L.polyline(
        [
          [guessCoords.lat || guessCoords.latitude, guessCoords.lon || guessCoords.longitude],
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

    // Display guess marker if we have guessed location but no interactive guess marker
    if (guessedLocationRef.current && !guessMarkerRef.current) {
      const guessMarker = L.marker(
        [guessedLocationRef.current.latitude, guessedLocationRef.current.longitude],
        {
          icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41],
          }),
        }
      )
        .bindPopup(
          `Your guess<br>Lat: ${guessedLocationRef.current.latitude.toFixed(
            8
          )}<br>Lon: ${guessedLocationRef.current.longitude.toFixed(8)}`
        )
        .addTo(mapRef.current);

      guessMarkerRef.current = guessMarker;
    }

    // Always add/update tick mark at guess location (gray) - show user's guess
    if (guessedLocationRef.current) {
      // Remove old tick mark if it exists
      if (guessTickRef.current) {
        guessTickRef.current.circle.remove();
        guessTickRef.current.horizontalLine.remove();
        guessTickRef.current.verticalLine.remove();
      }

      // Create new tick mark at guess location
      const guessTick = createTickMark(
        guessedLocationRef.current.latitude,
        guessedLocationRef.current.longitude,
        '#8aa29e'
      );
      guessTickRef.current = guessTick;
    }

    // Fit map to show both markers if both exist
    const markersToShow = [];
    if (guessMarkerRef.current) markersToShow.push(guessMarkerRef.current);
    if (correctMarkerRef.current) markersToShow.push(correctMarkerRef.current);

    if (markersToShow.length === 2 && isMountedRef.current && mapRef.current) {
      try {
        const group = L.featureGroup(markersToShow);
        mapRef.current.fitBounds(group.getBounds(), { padding: [50, 50], duration: 0 });
      } catch (error) {
        // Silently ignore errors if map was removed during animation
        console.debug('Map error during fitBounds (likely unmounted):', error);
      }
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
    if (guessTickRef.current) {
      guessTickRef.current.circle.remove();
      guessTickRef.current.horizontalLine.remove();
      guessTickRef.current.verticalLine.remove();
      guessTickRef.current = null;
    }
    if (correctTickRef.current) {
      correctTickRef.current.circle.remove();
      correctTickRef.current.horizontalLine.remove();
      correctTickRef.current.verticalLine.remove();
      correctTickRef.current = null;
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
    if (!mapRef.current || !isMountedRef.current) {
      return;
    }

    try {
      const centerLat = (CAMPUS_BOUNDS.north + CAMPUS_BOUNDS.south) / 2;
      const centerLon = (CAMPUS_BOUNDS.east + CAMPUS_BOUNDS.west) / 2;
      mapRef.current.setView([centerLat, centerLon], 16);
    } catch (error) {
      // Silently ignore errors if map was removed
      console.debug('Map error during setView (likely unmounted):', error);
    }
  };

  return {
    isMapReady,
    selectedCoords,
    clearMap,
    resetMapView,
    showCorrectLocation,
  };
};
