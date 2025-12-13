// 지도 상호작용을 위한 커스텀 훅 (터치 핸들러)

import MapboxGL from "@rnmapbox/maps";
import type { DrawMode } from "../types/mapTypes";

export const useMapInteraction = (
  mapRef: React.RefObject<MapboxGL.MapView | null>,
  drawMode: DrawMode,
  setDragPoint: (point: number[] | null) => void
) => {
  const handleTouchMove = async (e: any) => {
    if (drawMode === "NONE") return;
    if (drawMode !== "LINE" && drawMode !== "POLYGON") return;
    if (mapRef.current) {
      const { locationX, locationY } = e.nativeEvent;
      try {
        const coord = await mapRef.current.getCoordinateFromView([
          locationX,
          locationY,
        ]);
        setDragPoint(coord);
      } catch (err) {}
    }
  };

  const handleTouchEnd = () => {
    setDragPoint(null);
  };

  return {
    handleTouchMove,
    handleTouchEnd,
  };
};
