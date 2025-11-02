export enum ActivityType {
  ROUTINE_CHECKPOINT = 'Routine Checkpoint',
  SPEED_TRAP = 'Speed Trap',
  TRAFFIC_STOP = 'Traffic Stop',
  HEAVY_PRESENCE = 'Heavy Presence',
  OTHER = 'Other'
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Report {
  id: string;
  activity: ActivityType;
  summary: string;
  location: Coordinates;
  locationName?: string;
  timestamp: number;
}