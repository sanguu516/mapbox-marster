// 공역 레이어 컴포넌트 - 지도에 GeoJSON 공역 데이터를 렌더링

import { BASIS_AREA_GEOJSON, BASIS_AREA_NM } from "@/constants/geojson/basis";
import {
  CONTROL_AREA_GEOJSON,
  CONTROL_AREA_NM,
} from "@/constants/geojson/control";
import MapboxGL from "@rnmapbox/maps";
import { getLayerConfig } from "../utils/mapUtils";

interface AirspaceLayersProps {
  visibility: Record<string, boolean>;
}

export const AirspaceLayers = ({ visibility }: AirspaceLayersProps) => {
  // 참조 로직에 맞게 레이어 목록 구성
  const layerList = [
    ...BASIS_AREA_NM.map((item, idx) => ({
      layer: item,
      value: String(idx + 1).padStart(4, "0"),
      type: "BASIS",
    })),
    ...CONTROL_AREA_NM.map((item) => ({
      layer: item,
      value: "0003",
      type: "CONTROL",
    })),
  ];

  return (
    <>
      {layerList.map((item) => {
        const { layer, value, type } = item;
        const data =
          type === "BASIS"
            ? BASIS_AREA_GEOJSON[layer]
            : CONTROL_AREA_GEOJSON[layer];

        if (!data) {
          console.log(`[Airspace] Data missing for ${layer}`);
          return null;
        }

        // 가시성 체크
        if (!visibility[value]) {
          return null;
        }

        // 기본 설정
        const config = getLayerConfig(value);

        // 스타일 로직
        let fillColor: any = config.color;
        let fillOpacity: any = config.opacity;
        let fillOutlineColor: any = config.color;

        // '0003' (관제구역 / 비행장)에 대한 특별 처리
        if (value === "0003") {
          // divCd 기반 색상 지정
          fillColor = [
            "match",
            ["get", "divCd"],
            "원추밖",
            "#ffc966",
            "원추",
            "#a4edf5",
            "금지",
            "#FF3648",
            "공백",
            "#ffffff",
            "50m",
            "#937ea3",
            "60m",
            "#326ffc",
            "70m",
            "#66d660",
            config.color, // 기본값
          ];

          // 투명도 조정
          fillOpacity = [
            "case",
            ["==", ["get", "divCd"], "공백"],
            0.2, // '공백'에 대해 낮은 투명도
            ["==", ["get", "isLine"], true],
            0, // 라인에 대해 보이지 않는 채우기
            config.opacity, // 기본 투명도
          ];
        }

        return (
          <MapboxGL.ShapeSource key={layer} id={layer} shape={data}>
            {/* 채우기 레이어 */}
            <MapboxGL.FillLayer
              id={`${layer}-fill`}
              style={{
                fillColor: fillColor,
                fillOutlineColor: fillOutlineColor,
                fillOpacity: fillOpacity,
              }}
            />
            {/* 라인 레이어 (isLine=true 항목 또는 테두리용) */}
            <MapboxGL.LineLayer
              id={`${layer}-line`}
              filter={["==", ["get", "isLine"], true]}
              style={{
                lineColor: ["coalesce", ["get", "lineColor"], "#555555"],
                lineWidth: ["coalesce", ["get", "lineWidth"], 1],
                lineOpacity: 0.5,
              }}
            />
          </MapboxGL.ShapeSource>
        );
      })}
    </>
  );
};
