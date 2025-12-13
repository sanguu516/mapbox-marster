import { useEffect, useRef, useState } from "react";
import {
  ANIMATION_CONFIG,
  DRONE_FLIGHT_PATH,
  INITIAL_DRONE_STATUS,
} from "../constants/droneData";
import { DroneStatus } from "../types/drone";
import { getDistanceFromLatLonInKm } from "../utils/mapUtils";

// Helper to interpolate between two values
const interpolate = (start: number, end: number, factor: number) => {
  return start + (end - start) * factor;
};

// Helper to calculate bearing
const calculateBearing = (
  startLat: number,
  startLng: number,
  destLat: number,
  destLng: number
) => {
  const startLatRad = (startLat * Math.PI) / 180;
  const startLngRad = (startLng * Math.PI) / 180;
  const destLatRad = (destLat * Math.PI) / 180;
  const destLngRad = (destLng * Math.PI) / 180;

  const y = Math.sin(destLngRad - startLngRad) * Math.cos(destLatRad);
  const x =
    Math.cos(startLatRad) * Math.sin(destLatRad) -
    Math.sin(startLatRad) *
      Math.cos(destLatRad) *
      Math.cos(destLngRad - startLngRad);
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
};

export const useDroneSimulation = () => {
  const [isPlaying, setIsPlaying] = useState(false); // Start paused or playing? User said "follows... stop it", so maybe paused? Default playing is fine if smooth.
  const [currentPosition, setCurrentPosition] = useState({
    coordinate: DRONE_FLIGHT_PATH[0].coordinate,
    altitude: DRONE_FLIGHT_PATH[0].altitude,
    heading: 0,
  });

  const [droneStatus, setDroneStatus] =
    useState<DroneStatus>(INITIAL_DRONE_STATUS);

  // Simulation state refs to avoid re-renders just for logic vars
  const stateRef = useRef({
    segmentIndex: 0,
    progress: 0, // 0 to 1 along current segment
    lastTime: 0,
  });

  const requestRef = useRef<number>(0);

  const updatePosition = (timestamp: number) => {
    if (!stateRef.current.lastTime) stateRef.current.lastTime = timestamp;
    const deltaTime = (timestamp - stateRef.current.lastTime) / 1000; // seconds
    stateRef.current.lastTime = timestamp;

    if (deltaTime > 0.1) {
      // Prevent huge jumps if lag
      requestRef.current = requestAnimationFrame(updatePosition);
      return;
    }

    const { segmentIndex, progress } = stateRef.current;

    // Safety check
    if (segmentIndex >= DRONE_FLIGHT_PATH.length) {
      // Loop or stop? Path loops in data (start=end).
      stateRef.current.segmentIndex = 0;
      stateRef.current.progress = 0;
    }

    const startNode = DRONE_FLIGHT_PATH[segmentIndex];
    const nextNode =
      DRONE_FLIGHT_PATH[(segmentIndex + 1) % DRONE_FLIGHT_PATH.length];

    // Calculate segment distance in km
    const distKm = getDistanceFromLatLonInKm(
      startNode.coordinate[1],
      startNode.coordinate[0],
      nextNode.coordinate[1],
      nextNode.coordinate[0]
    );
    const distM = distKm * 1000;

    // Speed in m/s (30km/h = ~8.33m/s)
    const speedMs = (ANIMATION_CONFIG.DRONE_SPEED * 1000) / 3600;

    // Distance to travel this frame
    const moveDist = speedMs * deltaTime;

    // Update progress
    // If distM is 0 (duplicate points), skip
    let newProgress = progress;
    if (distM > 0) {
      newProgress += moveDist / distM;
    } else {
      newProgress = 1.1; // force next
    }

    if (newProgress >= 1) {
      // Move to next segment
      stateRef.current.segmentIndex =
        (segmentIndex + 1) % DRONE_FLIGHT_PATH.length;
      stateRef.current.progress = 0;
      // Recursive call/carry over unused logic omitted for simplicity, reset to 0 is interpolated fine for frequent frames
    } else {
      stateRef.current.progress = newProgress;
    }

    // Interpolate
    const nowIndex = stateRef.current.segmentIndex;
    const nextIndex = (nowIndex + 1) % DRONE_FLIGHT_PATH.length;
    const p1 = DRONE_FLIGHT_PATH[nowIndex];
    const p2 = DRONE_FLIGHT_PATH[nextIndex];
    const t = stateRef.current.progress;

    const newLat = interpolate(p1.coordinate[1], p2.coordinate[1], t);
    const newLng = interpolate(p1.coordinate[0], p2.coordinate[0], t);
    const newAlt = interpolate(p1.altitude, p2.altitude, t);
    const heading = calculateBearing(
      p1.coordinate[1],
      p1.coordinate[0],
      p2.coordinate[1],
      p2.coordinate[0]
    );

    setCurrentPosition({
      coordinate: [newLng, newLat],
      altitude: newAlt,
      heading: heading,
    });

    // Update status (battery, time)
    setDroneStatus((prev) => ({
      ...prev,
      flightTime: prev.flightTime + deltaTime,
      battery: Math.max(
        0,
        prev.battery - ANIMATION_CONFIG.BATTERY_DRAIN_RATE * deltaTime
      ),
      isFlying: true,
      speed: ANIMATION_CONFIG.DRONE_SPEED,
    }));

    requestRef.current = requestAnimationFrame(updatePosition);
  };

  useEffect(() => {
    if (isPlaying) {
      stateRef.current.lastTime = 0;
      requestRef.current = requestAnimationFrame(updatePosition);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying]);

  const togglePlayPause = () => setIsPlaying((prev) => !prev);

  const reset = () => {
    setIsPlaying(false);
    stateRef.current = { segmentIndex: 0, progress: 0, lastTime: 0 };
    setCurrentPosition({
      coordinate: DRONE_FLIGHT_PATH[0].coordinate,
      altitude: DRONE_FLIGHT_PATH[0].altitude,
      heading: 0,
    });
    setDroneStatus(INITIAL_DRONE_STATUS);
  };

  return {
    currentPosition,
    droneStatus,
    isPlaying,
    togglePlayPause,
    reset,
    path: DRONE_FLIGHT_PATH,
  };
};
