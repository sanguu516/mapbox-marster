// 측정값 계산을 위한 커스텀 훅

import { useMemo } from "react";
import type { Measurement, ShapeCollection } from "../types/mapTypes";
import { getDistanceFromLatLonInKm, getMidpoint } from "../utils/mapUtils";

export const useMeasurements = (shapes: ShapeCollection): Measurement[] => {
  return useMemo(() => {
    const measurements: Measurement[] = [];

    shapes.features.forEach((feature: any, index: number) => {
      if (feature.properties.type === "CIRCLE") {
        if (feature.properties.radius) {
          measurements.push({
            id: `measure-${index}-radius`,
            coordinate: feature.geometry.coordinates[0][0],
            text: `반경\n${Math.round(feature.properties.radius * 1000)}m`,
            type: "LABEL",
          });
        }
      } else if (feature.properties.type === "POLYGON") {
        const coords = feature.geometry.coordinates[0];
        for (let i = 0; i < coords.length - 1; i++) {
          const p1 = coords[i];
          const p2 = coords[i + 1];
          const dist = getDistanceFromLatLonInKm(p1[1], p1[0], p2[1], p2[0]);
          measurements.push({
            id: `measure-${index}-edge-${i}`,
            coordinate: getMidpoint(p1, p2),
            text: `거리\n${(dist * 1000).toFixed(2)}m`,
            type: "LABEL",
          });
        }
      }
    });

    return measurements;
  }, [shapes]);
};
