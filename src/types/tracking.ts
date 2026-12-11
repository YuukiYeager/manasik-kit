export type PilgrimStatus = "normal" | "sos" | "assistance" | "found";

export interface TrailPoint {
  lat: number;
  lng: number;
  at: string;
}

export type FloorDetectionSource = "manual" | "altitude" | "unknown";

export interface PilgrimLocation {
  id: string;
  name: string;
  groupCode: string;
  kloter?: string;
  phone?: string;
  hotel?: string;
  lat: number;
  lng: number;
  accuracy?: number | null;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  building: string;
  zoneDetected: string;
  floor: string;
  floorSource: FloorDetectionSource;
  estimatedFloorFromAltitude?: string | null;
  gateOrLandmark?: string;
  note?: string;
  photoDataUrl?: string | null;
  batteryLevel?: number | null;
  status: PilgrimStatus;
  sosTriggeredAt?: string | null;
  trail?: TrailPoint[];
  updatedAt: string;
  isDemo?: boolean;
}

export interface MeetingPoint {
  groupCode: string;
  title: string;
  description: string;
  building: string;
  floor: string;
  gateOrLandmark: string;
  lat: number;
  lng: number;
  updatedAt: string;
}

export interface TrackingSnapshot {
  storageMode: "redis" | "memory";
  pilgrims: PilgrimLocation[];
  meetingPoint: MeetingPoint | null;
  serverTime: string;
}
