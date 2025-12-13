// 도형 편집을 위한 드래그 가능한 핸들

import MapboxGL from "@rnmapbox/maps";
import { View } from "react-native";
import type { ShapeCollection } from "../types/mapTypes";

interface EditHandlesProps {
  editFeatureIndex: number | null;
  shapes: ShapeCollection;
  onHandleDrag: (
    index: number,
    type: "VERTEX" | "RADIUS",
    payload: any
  ) => void;
}

export const EditHandles = ({
  editFeatureIndex,
  shapes,
  onHandleDrag,
}: EditHandlesProps) => {
  if (editFeatureIndex === null || !shapes.features[editFeatureIndex]) {
    return null;
  }

  const feature = shapes.features[editFeatureIndex];

  // 폴리곤 꼭지점 핸들
  if (feature.properties.type === "POLYGON") {
    return (
      <>
        {(feature.geometry.coordinates as number[][][])[0].map(
          (coord: any, index: number) => {
            if (
              index ===
              (feature.geometry.coordinates as number[][][])[0].length - 1
            ) {
              return null; // 중복된 마지막 점 건너뛰기
            }

            return (
              <MapboxGL.PointAnnotation
                key={`handle-${index}`}
                id={`handle-${index}`}
                coordinate={coord}
                draggable
                onDrag={(e) => onHandleDrag(index, "VERTEX", e)}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: "white",
                    borderColor: "#C2185B",
                    borderWidth: 2,
                  }}
                />
              </MapboxGL.PointAnnotation>
            );
          }
        )}
      </>
    );
  }

  // 원 반지름 핸들
  if (feature.properties.type === "CIRCLE") {
    const center = feature.properties.center!;
    const radius = feature.properties.radius!;
    const distanceX = radius / (111.32 * Math.cos((center[1] * Math.PI) / 180));
    const handleCoord = [center[0] + distanceX, center[1]];

    return (
      <MapboxGL.PointAnnotation
        key="handle-radius"
        id="handle-radius"
        coordinate={handleCoord}
        draggable
        onDrag={(e) => onHandleDrag(0, "RADIUS", e)}
      >
        <View
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: "white",
            borderColor: "#C2185B",
            borderWidth: 2,
          }}
        />
      </MapboxGL.PointAnnotation>
    );
  }

  return null;
};
