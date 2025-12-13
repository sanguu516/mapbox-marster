// 지도 화면 - 가독성 향상을 위한 리팩토링

import { Ionicons } from "@expo/vector-icons";
import MapboxGL, { Camera, MapView } from "@rnmapbox/maps";
import { useRef, useState } from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";

// 로컬 imports
import { AirspaceFilterPanel } from "../../components/AirspaceFilterPanel";
import { AirspaceLayers } from "../../components/AirspaceLayers";
import { ControlBar } from "../../components/ControlBar";
import { EditHandles } from "../../components/EditHandles";
import { MeasurementLabels } from "../../components/MeasurementLabels";
import { ModeButtons } from "../../components/ModeButtons";
import { MAP_CONFIG, MAPBOX_NATIVE_KEY } from "../../constants/mapConstants";
import { useAirspaceFilter } from "../../hooks/useAirspaceFilter";
import { useDrawing } from "../../hooks/useDrawing";
import { useMapInteraction } from "../../hooks/useMapInteraction";
import { useMeasurements } from "../../hooks/useMeasurements";
import { styles } from "../../styles/mapStyles";
import type { MapType } from "../../types/mapTypes";

// Mapbox 초기화
MapboxGL.setAccessToken(MAPBOX_NATIVE_KEY || "");

export default function MapScreen() {
  const mapRef = useRef<MapboxGL.MapView>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapDimensions, setMapDimensions] = useState({ width: 0, height: 0 });
  const [mapType, setMapType] = useState<MapType>("NORMAL");
  const [isDarkMode, setIsDarkMode] = useState(false);

  // 공역 필터 상태
  const { visibility, toggleLayer } = useAirspaceFilter();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // 도형 그리기 상태 및 핸들러
  const {
    drawMode,
    setDrawMode,
    currentPoints,
    shapes,
    circleCenter,
    dragPoint,
    setDragPoint,
    editFeatureIndex,
    triggerHaptic,
    completeDrawing,
    undoLastPoint,
    reset,
    handleMapPress,
    handleHandleDrag,
    getPreviewSource,
  } = useDrawing();

  // 지도 상호작용 핸들러
  const { handleTouchMove, handleTouchEnd } = useMapInteraction(
    mapRef,
    drawMode,
    setDragPoint
  );

  // 측정값
  const measurements = useMeasurements(shapes);

  // 지도 스타일 URL (Korean + Dark/Light mode)
  const getMapStyleURL = () => {
    const baseStyles = {
      NORMAL: isDarkMode
        ? "mapbox://styles/mapbox/dark-v11?language=ko"
        : "mapbox://styles/mapbox/streets-v12?language=ko",
      SATELLITE: "mapbox://styles/mapbox/satellite-streets-v12?language=ko",
      TERRAIN: "mapbox://styles/mapbox/outdoors-v12?language=ko",
    };
    return baseStyles[mapType];
  };

  // 지도 타입 토글
  const toggleMapType = () => {
    setMapType((prev) => {
      if (prev === "NORMAL") return "SATELLITE";
      if (prev === "SATELLITE") return "TERRAIN";
      return "NORMAL";
    });
  };

  console.log(
    `[Mapbox] Platform: ${Platform.OS}, Token: ${
      MAPBOX_NATIVE_KEY
        ? "Loaded (" + MAPBOX_NATIVE_KEY.length + " chars)"
        : "Missing"
    }`
  );

  return (
    <View style={styles.page}>
      <View
        style={styles.mapContainer}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setMapDimensions({ width, height });
          setMapReady(true);
        }}
      >
        {mapReady && mapDimensions.width > 0 && mapDimensions.height > 0 ? (
          <MapView
            ref={mapRef}
            style={styles.map}
            styleURL={getMapStyleURL()}
            onPress={handleMapPress}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            logoEnabled={false}
            scaleBarEnabled={false}
            pitchEnabled={true}
            rotateEnabled={true}
          >
            <Camera
              zoomLevel={MAP_CONFIG.DEFAULT_ZOOM}
              centerCoordinate={MAP_CONFIG.DEFAULT_CENTER}
              pitch={
                mapType === "TERRAIN"
                  ? MAP_CONFIG.TERRAIN_PITCH
                  : MAP_CONFIG.NORMAL_PITCH
              }
              animationDuration={1000}
            />

            {/* 지형 소스 및 레이어 (TERRAIN 모드에서만) */}
            {mapType === "TERRAIN" && (
              <>
                <MapboxGL.RasterDemSource
                  id="mapbox-dem"
                  url="mapbox://mapbox.mapbox-terrain-dem-v1"
                  tileSize={512}
                  maxZoomLevel={14}
                >
                  <MapboxGL.Atmosphere style={{}} />
                </MapboxGL.RasterDemSource>
                <MapboxGL.Terrain
                  sourceID="mapbox-dem"
                  exaggeration={MAP_CONFIG.TERRAIN_EXAGGERATION}
                />
              </>
            )}

            {/* 3D 건물 (일반/지형 모드용) */}
            {mapType !== "SATELLITE" && (
              <MapboxGL.FillExtrusionLayer
                id="3d-buildings"
                sourceLayerID="building"
                sourceID="composite"
                filter={["==", "extrude", "true"]}
                minZoomLevel={15}
                maxZoomLevel={22}
                style={{
                  fillExtrusionColor: "#aaa",
                  fillExtrusionOpacity: 0.6,
                  fillExtrusionHeight: ["get", "height"],
                  fillExtrusionBase: ["get", "min_height"],
                }}
              />
            )}

            {/* 공역 레이어 렌더링 */}
            <AirspaceLayers visibility={visibility} />

            {/* 그린 도형들 */}
            <MapboxGL.ShapeSource id="shapes" shape={shapes}>
              <MapboxGL.LineLayer
                id="lines"
                style={{
                  lineColor: "#C2185B",
                  lineWidth: 2,
                  lineDasharray: [2, 2],
                }}
              />
              <MapboxGL.FillLayer
                id="polygons"
                filter={[
                  "any",
                  ["==", ["get", "type"], "POLYGON"],
                  ["==", ["get", "type"], "CIRCLE"],
                ]}
                style={{
                  fillColor: "#Bcaaa4",
                  fillOpacity: 0.4,
                  fillOutlineColor: "#C2185B",
                }}
              />
              <MapboxGL.CircleLayer
                id="vertices"
                filter={["==", ["get", "type"], "HANDLE"]}
                style={{
                  circleRadius: 6,
                  circleColor: "#FFFFFF",
                  circleStrokeColor: "#C2185B",
                  circleStrokeWidth: 2,
                }}
              />
            </MapboxGL.ShapeSource>

            {/* 측정값 레이블 */}
            <MeasurementLabels measurements={measurements} />

            {/* 편집 핸들 */}
            <EditHandles
              editFeatureIndex={editFeatureIndex}
              shapes={shapes}
              onHandleDrag={handleHandleDrag}
            />

            {/* 미리보기 소스 */}
            <MapboxGL.ShapeSource
              id="preview"
              shape={getPreviewSource() as any}
            >
              <MapboxGL.LineLayer
                id="previewLine"
                style={{
                  lineColor: "#C2185B",
                  lineWidth: 2,
                  lineDasharray: [2, 2],
                }}
              />
              <MapboxGL.FillLayer
                id="previewFill"
                style={{
                  fillColor: "#Bcaaa4",
                  fillOpacity: 0.4,
                }}
              />
              <MapboxGL.CircleLayer
                id="previewPoint"
                style={{
                  circleRadius: 6,
                  circleColor: "#FFFFFF",
                  circleStrokeColor: "#C2185B",
                  circleStrokeWidth: 2,
                }}
              />
            </MapboxGL.ShapeSource>
          </MapView>
        ) : (
          <View style={styles.loadingContainer}>
            <Text>Loading Map...</Text>
          </View>
        )}
      </View>

      <View style={styles.bottomContainer}>
        <ModeButtons
          drawMode={drawMode}
          mapType={mapType}
          onDrawModeChange={setDrawMode}
          onMapTypeToggle={toggleMapType}
          onFilterPress={() => {
            triggerHaptic("light");
            setIsFilterOpen(true);
          }}
          onHaptic={() => triggerHaptic("light")}
        />

        <ControlBar
          currentPointsCount={currentPoints.length}
          onUndo={undoLastPoint}
          onComplete={completeDrawing}
          onReset={reset}
        />
      </View>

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

      {/* 필터 패널 오버레이 */}
      {isFilterOpen && (
        <AirspaceFilterPanel
          visibility={visibility}
          onToggle={toggleLayer}
          onClose={() => setIsFilterOpen(false)}
        />
      )}
    </View>
  );
}
