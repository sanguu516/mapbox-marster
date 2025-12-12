// 지도 상수 및 설정

export const MAPBOX_NATIVE_KEY = process.env.EXPO_PUBLIC_MAPBOX_NATIVE_KEY;

export const MAP_STYLES = {
  NORMAL: "mapbox://styles/mapbox/light-v11",
  SATELLITE: "mapbox://styles/mapbox/satellite-streets-v12",
  TERRAIN: "mapbox://styles/mapbox/satellite-streets-v12", // Terrain은 위성 이미지 + 3D 지형 사용
} as const;

export const MAP_CONFIG = {
  DEFAULT_ZOOM: 10,
  DEFAULT_CENTER: [126.9784, 37.5665] as [number, number],
  TERRAIN_PITCH: 60,
  NORMAL_PITCH: 0,
  TERRAIN_EXAGGERATION: 1.5,
  CIRCLE_POINTS: 64,
} as const;
