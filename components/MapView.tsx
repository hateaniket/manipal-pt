import React, { useEffect, useRef, useState } from 'react';
import { Report } from '../types';
import { createMapIcon } from './MapIcons';
import { MyLocationIcon } from './Icons';

// Let TypeScript know that 'L' is a global object from the Leaflet script
declare const L: any;

interface MapViewProps {
  reports: Report[];
  focusedReportId: string | null;
}

const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const seconds = Math.floor((now - timestamp) / 1000);

    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};


const MapView: React.FC<MapViewProps> = ({ reports, focusedReportId }) => {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<Map<string, any>>(new Map());
  const userMarkerRef = useRef<any>(null);
  const [userPosition, setUserPosition] = useState<any>(null);

  // Initialize map
  useEffect(() => {
    if (mapRef.current) return; // initialize only once

    mapRef.current = L.map('map-container', { zoomControl: false }).setView([13.3525, 74.7860], 15); // Centered on Manipal

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(mapRef.current);
    
    // Start watching user's location
    const watchId = navigator.geolocation.watchPosition(
        (position) => {
            const latlng = L.latLng(position.coords.latitude, position.coords.longitude);
            setUserPosition(latlng);

            if (!userMarkerRef.current) {
                const userIcon = L.divIcon({
                    html: '<div class="user-location-icon"></div>',
                    className: '',
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                });
                userMarkerRef.current = L.marker(latlng, { icon: userIcon, zIndexOffset: 1000 }).addTo(mapRef.current);
            } else {
                userMarkerRef.current.setLatLng(latlng);
            }
        },
        (error) => {
            console.error("Error watching position:", error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    return () => {
        if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
        }
        navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  // Update markers when reports change
  useEffect(() => {
    if (!mapRef.current) return;

    const existingMarkerIds = new Set(markersRef.current.keys());
    const incomingReportIds = new Set(reports.map(r => r.id));

    // Remove old markers
    for (const id of existingMarkerIds) {
        if (!incomingReportIds.has(id)) {
            markersRef.current.get(id)?.remove();
            markersRef.current.delete(id);
        }
    }
    
    // Add or update markers
    reports.forEach(report => {
        if (markersRef.current.has(report.id)) return; // Already exists

        const popupContent = `
            <div class="font-sans">
                <p class="font-bold text-base text-white">${report.activity}</p>
                <p class="text-gray-200">${report.summary.substring(report.summary.indexOf(' ') + 1)}</p>
                <p class="text-sm text-gray-400 italic mt-1">📍 ${report.locationName || 'Location not specified'}</p>
                <p class="text-xs text-right text-gray-500 mt-2">${formatTimeAgo(report.timestamp)}</p>
            </div>
        `;
        const marker = L.marker(
            [report.location.latitude, report.location.longitude],
            { icon: createMapIcon(report.activity) }
        ).addTo(mapRef.current).bindPopup(popupContent, {
            className: 'glass-popup'
        });
        markersRef.current.set(report.id, marker);
    });

    // Auto-fit map unless a specific report is focused
    if (reports.length > 0 && !focusedReportId) {
        const group = L.featureGroup(Array.from(markersRef.current.values()));
        mapRef.current.fitBounds(group.getBounds().pad(0.2), { animate: true });
    }

  }, [reports, focusedReportId]);

  // Focus on a specific report when focusedReportId changes
  useEffect(() => {
    if (focusedReportId && markersRef.current.has(focusedReportId)) {
        const marker = markersRef.current.get(focusedReportId);
        const latLng = marker.getLatLng();
        mapRef.current.setView(latLng, 17, { animate: true }); // Zoom in closer
        marker.openPopup();
    }
  }, [focusedReportId]);
  
  const handleRecenter = () => {
    if (userPosition && mapRef.current) {
        mapRef.current.setView(userPosition, 16, { animate: true });
    }
  };


  return (
    <div className="relative">
      <div 
          id="map-container" 
          className="h-[60vh] w-full rounded-2xl border border-white/10 shadow-lg bg-gray-800"
          aria-label="Map of police reports in Manipal"
      ></div>
      {userPosition && (
        <button
          onClick={handleRecenter}
          className="absolute bottom-5 right-5 z-[1000] recenter-btn"
          aria-label="Center map on my location"
        >
          <MyLocationIcon className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};

export default MapView;