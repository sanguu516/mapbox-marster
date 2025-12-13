import { Ionicons } from "@expo/vector-icons";
import MapboxGL from "@rnmapbox/maps";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Drone3D } from "../../components/Drone3D";
import { DroneControls } from "../../components/DroneControls";
import { DroneStatusPanel } from "../../components/DroneStatusPanel";
import { MAP_CONFIG } from "../../constants/droneData";
import { useDroneSimulation } from "../../hooks/useDroneSimulation";

// Helper to create a buffer corridor around a line
const createLineBuffer = (
  coordinates: [number, number][],
  bufferDistanceKm: number,
  segmentsPerSide = 8
): [number, number][][] => {
  const bufferCoords: [number, number][] = [];
  const leftSide: [number, number][] = [];
  const rightSide: [number, number][] = [];

  for (let i = 0; i < coordinates.length; i++) {
    const curr = coordinates[i];
    const prev = i > 0 ? coordinates[i - 1] : null;
    const next = i < coordinates.length - 1 ? coordinates[i + 1] : null;

    // Calculate perpendicular offset
    let angle: number;
    if (prev && next) {
      // Middle point - average of two segments
      const angle1 = Math.atan2(curr[1] - prev[1], curr[0] - prev[0]);
      const angle2 = Math.atan2(next[1] - curr[1], next[0] - curr[0]);
      angle = (angle1 + angle2) / 2;
    } else if (prev) {
      // End point
      angle = Math.atan2(curr[1] - prev[1], curr[0] - prev[0]);
    } else if (next) {
      // Start point
      angle = Math.atan2(next[1] - curr[1], next[0] - curr[0]);
    } else {
      continue;
    }

    const perpAngle = angle + Math.PI / 2;
    const latOffset = (bufferDistanceKm / 111) * Math.cos(perpAngle);
    const lngOffset =
      (bufferDistanceKm / (111 * Math.cos((curr[1] * Math.PI) / 180))) *
      Math.sin(perpAngle);

    leftSide.push([curr[0] + lngOffset, curr[1] + latOffset]);
    rightSide.push([curr[0] - lngOffset, curr[1] - latOffset]);
  }

  // Add rounded cap at start
  const startPoint = coordinates[0];
  const startAngle = Math.atan2(
    coordinates[1][1] - startPoint[1],
    coordinates[1][0] - startPoint[0]
  );
  for (let i = 0; i <= segmentsPerSide; i++) {
    const angle = startAngle - Math.PI / 2 + (Math.PI * i) / segmentsPerSide;
    const latOffset = (bufferDistanceKm / 111) * Math.sin(angle);
    const lngOffset =
      (bufferDistanceKm / (111 * Math.cos((startPoint[1] * Math.PI) / 180))) *
      Math.cos(angle);
    bufferCoords.push([startPoint[0] + lngOffset, startPoint[1] + latOffset]);
  }

  // Add left side
  bufferCoords.push(...leftSide);

  // Add rounded cap at end
  const endPoint = coordinates[coordinates.length - 1];
  const endAngle = Math.atan2(
    endPoint[1] - coordinates[coordinates.length - 2][1],
    endPoint[0] - coordinates[coordinates.length - 2][0]
  );
  for (let i = 0; i <= segmentsPerSide; i++) {
    const angle = endAngle + Math.PI / 2 + (Math.PI * i) / segmentsPerSide;
    const latOffset = (bufferDistanceKm / 111) * Math.sin(angle);
    const lngOffset =
      (bufferDistanceKm / (111 * Math.cos((endPoint[1] * Math.PI) / 180))) *
      Math.cos(angle);
    bufferCoords.push([endPoint[0] + lngOffset, endPoint[1] + latOffset]);
  }

  // Add right side (reversed)
  bufferCoords.push(...rightSide.reverse());

  // Close the polygon
  bufferCoords.push(bufferCoords[0]);

  return [bufferCoords];
};

export default function DroneScreen() {
  const {
    currentPosition,
    droneStatus,
    isPlaying,
    togglePlayPause,
    reset,
    path,
  } = useDroneSimulation();

  const [isDarkMode, setIsDarkMode] = useState(false);

  const mapStyleURL = isDarkMode
    ? "mapbox://styles/mapbox/dark-v11?language=ko"
    : "mapbox://styles/mapbox/light-v11?language=ko";

  useEffect(() => {
    console.log("DroneScreen mounted");
  }, []);

  const routeGeoJSON = useMemo(
    () => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: path.map((p) => p.coordinate),
      },
    }),
    [path]
  );

  // Path-based buffer corridor (100m)
  const bufferCorridorGeoJSON = useMemo(
    () => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "Polygon" as const,
        coordinates: createLineBuffer(
          path.map((p) => p.coordinate),
          0.1 // 100m buffer
        ),
      },
    }),
    [path]
  );

  return (
    <View style={styles.page}>
      <MapboxGL.MapView style={styles.map} styleURL={mapStyleURL}>
        <MapboxGL.Camera
          zoomLevel={MAP_CONFIG.INITIAL_ZOOM}
          centerCoordinate={MAP_CONFIG.INITIAL_CENTER}
          pitch={MAP_CONFIG.PITCH}
          animationDuration={0}
        />

        {/* 3D Elevated Path using FillExtrusion - Bright colors */}
        <MapboxGL.ShapeSource id="route3DSource" shape={bufferCorridorGeoJSON}>
          <MapboxGL.FillExtrusionLayer
            id="route3DExtrusion"
            minZoomLevel={0}
            maxZoomLevel={22}
            style={{
              fillExtrusionColor: "#A0C4FF",
              fillExtrusionOpacity: 0.2,
              fillExtrusionHeight: 150, // 150m height for 3D effect
              fillExtrusionBase: 0,
            }}
          />
        </MapboxGL.ShapeSource>

        {/* Main flight path line (on top of 3D) - Bright yellow */}
        <MapboxGL.ShapeSource id="routeSource" shape={routeGeoJSON}>
          <MapboxGL.LineLayer
            id="routeLineBold"
            style={{
              lineColor: "#FFFF00",
              lineWidth: 6,
              lineOpacity: 1,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        </MapboxGL.ShapeSource>

        {/* Buffer corridor outline */}
        <MapboxGL.ShapeSource
          id="bufferOutlineSource"
          shape={bufferCorridorGeoJSON}
        >
          <MapboxGL.LineLayer
            id="bufferOutlineBorder"
            style={{
              lineColor: "#007AFF",
              lineWidth: 2,
              lineOpacity: 0.6,
              lineDasharray: [4, 2],
            }}
          />
          <MapboxGL.FillLayer
            id="bufferOutlineFill"
            style={{
              fillColor: "#B0D4FF",
              fillOpacity: 0.05,
            }}
          />
        </MapboxGL.ShapeSource>

        {/* Drone 3D model - larger for visibility */}
        <Drone3D
          coordinate={currentPosition.coordinate}
          heading={currentPosition.heading}
          scale={2.0} // Larger for better visibility
          altitude={currentPosition.altitude}
        />
      </MapboxGL.MapView>

      {/* Dark/Light Mode Toggle */}
      <TouchableOpacity
        style={styles.modeToggleBtn}
        onPress={() => setIsDarkMode(!isDarkMode)}
      >
        <Ionicons
          name={isDarkMode ? "sunny" : "moon"}
          size={24}
          color={isDarkMode ? "#FFD700" : "#4A5568"}
        />
      </TouchableOpacity>

      <DroneStatusPanel position={currentPosition} status={droneStatus} />

      <DroneControls
        isPlaying={isPlaying}
        onTogglePlayPause={togglePlayPause}
        onReset={reset}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#000",
  },
  map: {
    flex: 1,
  },
  modeToggleBtn: {
    position: "absolute",
    top: 60,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
