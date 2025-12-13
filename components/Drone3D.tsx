import MapboxGL from "@rnmapbox/maps";
import React from "react";
import { useModelAsset } from "../hooks/useModelAsset";

const droneModelAsset = require("../assets/images/drone-1.glb");

interface Drone3DProps {
  coordinate: [number, number];
  heading: number;
  scale?: number;
  altitude?: number;
}

export const Drone3D = ({
  coordinate,
  heading,
  scale = 100,
  altitude = 0,
}: Drone3DProps) => {
  const MODEL_ID = "droneModel";
  const modelUri = useModelAsset(droneModelAsset);

  if (!modelUri) {
    return null; // 모델이 로드되기 전에는 렌더링하지 않음
  }

  return (
    <>
      {/* 1. 모델 등록 (file:// URI 사용) */}
      <MapboxGL.Models
        models={{
          [MODEL_ID]: modelUri,
        }}
      />

      {/* 2. 조명 설정 */}
      <MapboxGL.Light
        style={{
          intensity: 1.0,
          position: [1.5, 90, 80],
        }}
      />

      {/* 3. 3D 모델 */}
      <MapboxGL.ShapeSource
        id="droneSource"
        shape={{
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: coordinate,
          },
          properties: {},
        }}
      >
        <MapboxGL.ModelLayer
          id="droneLayer"
          aboveLayerID="routeLineBold"
          minZoomLevel={0}
          maxZoomLevel={22}
          style={{
            modelId: MODEL_ID,
            modelScale: [scale, scale, scale],
            modelRotation: [0, 0, heading],
            modelTranslation: [0, 0, altitude],
            modelOpacity: 1,
          }}
        />
      </MapboxGL.ShapeSource>
    </>
  );
};
