// 도형의 측정값 레이블 (거리 및 반경 표시)

import MapboxGL from "@rnmapbox/maps";
import { Text, View } from "react-native";
import type { Measurement } from "../types/mapTypes";

interface MeasurementLabelsProps {
  measurements: Measurement[];
}

export const MeasurementLabels = ({ measurements }: MeasurementLabelsProps) => {
  return (
    <>
      {measurements.map((m) => (
        <MapboxGL.PointAnnotation
          key={m.id}
          id={m.id}
          coordinate={m.coordinate}
        >
          <View
            style={{
              backgroundColor: "#333333",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 6,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 12,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {m.text}
            </Text>
          </View>
        </MapboxGL.PointAnnotation>
      ))}
    </>
  );
};
