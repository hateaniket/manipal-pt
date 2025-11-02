import { ActivityType } from '../types';

// Let TypeScript know that 'L' is a global object from the Leaflet script
declare const L: any;

const iconHtml = (svgPath: string, className: string) => `
  <div class="map-icon ${className}">
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      ${svgPath}
    </svg>
  </div>
`;

const checkpointPath = '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />';
const speedTrapPath = '<path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />';
const trafficStopPath = '<path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1z" />';
const heavyPresencePath = '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />';
const otherPath = '<path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />';


export const createMapIcon = (activity: ActivityType) => {
  const iconOptions = {
    className: '', // we use our own styled div, so leaflet's default class is not needed
    iconSize: [36, 36],
    iconAnchor: [18, 36], // Point of the icon which will correspond to marker's location
    popupAnchor: [0, -38] // Point from which the popup should open relative to the iconAnchor
  };

  switch (activity) {
    case ActivityType.ROUTINE_CHECKPOINT:
      return L.divIcon({ ...iconOptions, html: iconHtml(checkpointPath, 'map-icon-checkpoint') });
    case ActivityType.SPEED_TRAP:
      return L.divIcon({ ...iconOptions, html: iconHtml(speedTrapPath, 'map-icon-speedtrap') });
    case ActivityType.TRAFFIC_STOP:
      return L.divIcon({ ...iconOptions, html: iconHtml(trafficStopPath, 'map-icon-trafficstop') });
    case ActivityType.HEAVY_PRESENCE:
      return L.divIcon({ ...iconOptions, html: iconHtml(heavyPresencePath, 'map-icon-heavypresence') });
    default:
      return L.divIcon({ ...iconOptions, html: iconHtml(otherPath, 'map-icon-other') });
  }
};