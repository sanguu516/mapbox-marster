// 지도 도형 그리기를 위한 타입 정의

export type DrawMode = "NONE" | "LINE" | "CIRCLE" | "POLYGON";

export type MapType = "NORMAL" | "SATELLITE" | "TERRAIN";

export type HapticStyle = "light" | "medium" | "heavy" | "success" | "error";

export type ShapeFeature = {
  type: "Feature";
  geometry:
    | { type: "Point"; coordinates: number[] }
    | { type: "LineString"; coordinates: number[][] }
    | { type: "Polygon"; coordinates: number[][][] };
  properties: {
    type: "LINE" | "CIRCLE" | "POLYGON" | "HANDLE";
    radius?: number;
    center?: number[];
    isPreview?: boolean;
  };
};

export interface ShapeCollection {
  type: "FeatureCollection";
  features: ShapeFeature[];
}

export interface Measurement {
  id: string;
  coordinate: number[];
  text: string;
  type: "LABEL";
}

export interface LayerConfig {
  color: string;
  opacity: number;
}
