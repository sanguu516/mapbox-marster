// 드론 관련 타입 정의

export interface DronePosition {
  coordinate: [number, number]; // [lng, lat]
  altitude: number; // meters
  heading: number; // degrees (0-360)
}

export interface DroneStatus {
  speed: number; // km/h
  battery: number; // percentage
  flightTime: number; // seconds
  isFlying: boolean;
}

export interface FlightPathPoint {
  coordinate: [number, number];
  altitude: number;
}

export type FlightPath = FlightPathPoint[];
