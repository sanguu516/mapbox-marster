// 지도 그리기 및 계산을 위한 유틸리티 함수

import type { LayerConfig, ShapeFeature } from "../types/mapTypes";

// 공역 타입에 따른 레이어 설정을 가져오는 헬퍼 함수
export const getLayerConfig = (value: string): LayerConfig => {
  switch (value) {
    case "0001":
      return { color: "#FF3648", opacity: 0.3 }; // 금지구역
    case "0002":
      return { color: "#FFA1AA", opacity: 0.3 }; // 제한구역
    case "0003":
      // 관제구역 - 컴포넌트에서 특별 처리
      return { color: "#ffc966", opacity: 0.3 };
    case "0004":
      return { color: "#A16A01", opacity: 0.3 };
    case "0005":
      return { color: "#AB40FF", opacity: 0.3 };
    case "0006":
      return { color: "#607D8B", opacity: 0.3 };
    case "0007":
      return { color: "#BFA77F", opacity: 0.3 };
    case "0008":
      return { color: "#40CF3B", opacity: 0.3 };
    default:
      return { color: "#888888", opacity: 0.3 };
  }
};

// 도를 라디안으로 변환
export const deg2rad = (deg: number): number => deg * (Math.PI / 180);

// 두 좌표 간의 거리를 킬로미터로 계산
export const getDistanceFromLatLonInKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // 지구 반지름 (km)
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d;
};

// GeoJSON 원 폴리곤 근사치 생성
export const createGeoJSONCircle = (
  center: number[],
  radiusInKm: number,
  points: number = 64
): ShapeFeature => {
  const coords = { latitude: center[1], longitude: center[0] };
  const km = radiusInKm;
  const ret: number[][] = [];
  const distanceX = km / (111.32 * Math.cos((coords.latitude * Math.PI) / 180));
  const distanceY = km / 110.574;

  let theta: number, x: number, y: number;
  for (let i = 0; i < points; i++) {
    theta = (i / points) * (2 * Math.PI);
    x = distanceX * Math.cos(theta);
    y = distanceY * Math.sin(theta);
    ret.push([coords.longitude + x, coords.latitude + y]);
  }
  ret.push(ret[0]); // 폴리곤 닫기

  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [ret] },
    properties: { type: "CIRCLE" },
  };
};

// 두 좌표의 중간 지점 가져오기
export const getMidpoint = (p1: number[], p2: number[]): number[] => {
  return [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
};
