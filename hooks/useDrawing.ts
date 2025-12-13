// 도형 그리기 상태 및 로직을 위한 커스텀 훅

import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import type { DrawMode, HapticStyle, ShapeCollection } from "../types/mapTypes";
import {
  createGeoJSONCircle,
  getDistanceFromLatLonInKm,
} from "../utils/mapUtils";

export const useDrawing = () => {
  const [drawMode, setDrawMode] = useState<DrawMode>("NONE");
  const [currentPoints, setCurrentPoints] = useState<number[][]>([]);
  const [shapes, setShapes] = useState<ShapeCollection>({
    type: "FeatureCollection",
    features: [],
  });
  const [circleCenter, setCircleCenter] = useState<number[] | null>(null);
  const [dragPoint, setDragPoint] = useState<number[] | null>(null);
  const [editFeatureIndex, setEditFeatureIndex] = useState<number | null>(null);
  const lastPress = useRef(0);

  const triggerHaptic = (style: HapticStyle) => {
    switch (style) {
      case "light":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case "medium":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case "heavy":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case "success":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case "error":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  };

  const handleDrawModeChange = (mode: DrawMode) => {
    setDrawMode(mode);
    setCurrentPoints([]);
    setCircleCenter(null);
    setDragPoint(null);
  };

  const completeDrawing = () => {
    if (currentPoints.length < 2) return;

    let newFeature;
    if (drawMode === "LINE") {
      newFeature = {
        type: "Feature" as const,
        geometry: { type: "LineString" as const, coordinates: currentPoints },
        properties: { type: "LINE" as const },
      };
    } else if (drawMode === "POLYGON") {
      const polyPoints = [...currentPoints];
      if (
        polyPoints[0][0] !== polyPoints[polyPoints.length - 1][0] ||
        polyPoints[0][1] !== polyPoints[polyPoints.length - 1][1]
      ) {
        polyPoints.push(polyPoints[0]);
      }
      newFeature = {
        type: "Feature" as const,
        geometry: { type: "Polygon" as const, coordinates: [polyPoints] },
        properties: { type: "POLYGON" as const },
      };
    }

    if (newFeature) {
      setShapes({ ...shapes, features: [...shapes.features, newFeature] });
      triggerHaptic("success");
    }
    setCurrentPoints([]);
  };

  const undoLastPoint = () => {
    if (drawMode === "CIRCLE" && circleCenter) {
      setCircleCenter(null);
      triggerHaptic("medium");
      return;
    }
    if (currentPoints.length > 0) {
      const newPoints = [...currentPoints];
      newPoints.pop();
      setCurrentPoints(newPoints);
      triggerHaptic("medium");
    }
  };

  const reset = () => {
    setShapes({ type: "FeatureCollection", features: [] });
    setCurrentPoints([]);
    setCircleCenter(null);
    setDragPoint(null);
    triggerHaptic("medium");
  };

  const handleMapPress = (feature: any) => {
    const now = Date.now();
    const isDoublePress = now - lastPress.current < 300;
    lastPress.current = now;

    if (isDoublePress) {
      if (feature && feature.properties) {
        const clickedIndex = shapes.features.findIndex(
          (f: any) =>
            JSON.stringify(f.geometry) === JSON.stringify(feature.geometry)
        );
        if (clickedIndex !== -1) {
          setEditFeatureIndex(clickedIndex);
          triggerHaptic("success");
          return;
        }
      }
      setEditFeatureIndex(null);
      return;
    }

    const coords = feature.geometry.coordinates;
    if (drawMode === "NONE") {
      setEditFeatureIndex(null);
      return;
    }

    if (drawMode === "LINE" || drawMode === "POLYGON") {
      setCurrentPoints([...currentPoints, coords]);
      triggerHaptic("light");
    } else if (drawMode === "CIRCLE") {
      if (!circleCenter) {
        setCircleCenter(coords);
        triggerHaptic("light");
      } else {
        const dist = getDistanceFromLatLonInKm(
          circleCenter[1],
          circleCenter[0],
          coords[1],
          coords[0]
        );
        const circleFeature = createGeoJSONCircle(circleCenter, dist) as any;
        circleFeature.properties = {
          ...circleFeature.properties,
          radius: dist,
          center: circleCenter,
        };

        setShapes({ ...shapes, features: [...shapes.features, circleFeature] });
        setCircleCenter(null);
        triggerHaptic("success");
      }
    }
    setDragPoint(null);
  };

  const handleHandleDrag = (
    index: number,
    type: "VERTEX" | "RADIUS",
    payload: any
  ) => {
    if (editFeatureIndex === null) return;

    const newShapes = { ...shapes };
    const feature = { ...newShapes.features[editFeatureIndex] };
    const newCoord = payload.geometry.coordinates;

    if (feature.properties.type === "POLYGON" && type === "VERTEX") {
      (feature.geometry.coordinates as number[][][])[0][index] = newCoord;
      if (index === 0) {
        (feature.geometry.coordinates as number[][][])[0][
          (feature.geometry.coordinates as number[][][])[0].length - 1
        ] = newCoord;
      }
      if (
        index ===
        (feature.geometry.coordinates as number[][][])[0].length - 1
      ) {
        (feature.geometry.coordinates as number[][][])[0][0] = newCoord;
      }
    } else if (feature.properties.type === "CIRCLE") {
      const center = feature.properties.center!;
      const dist = getDistanceFromLatLonInKm(
        center[1],
        center[0],
        newCoord[1],
        newCoord[0]
      );
      const newCircle = createGeoJSONCircle(center, dist) as any;
      newCircle.properties = { ...feature.properties, radius: dist };
      newShapes.features[editFeatureIndex] = newCircle;
      setShapes(newShapes);
      return;
    }

    newShapes.features[editFeatureIndex] = feature;
    setShapes(newShapes);
  };

  const getPreviewSource = () => {
    const features = [];
    if (currentPoints.length > 0) {
      if (drawMode === "LINE") {
        features.push({
          type: "Feature",
          geometry: { type: "LineString", coordinates: currentPoints },
          properties: {},
        });
        if (dragPoint) {
          features.push({
            type: "Feature",
            geometry: {
              type: "LineString",
              coordinates: [currentPoints[currentPoints.length - 1], dragPoint],
            },
            properties: { isPreview: true },
          });
        }
      } else if (drawMode === "POLYGON") {
        features.push({
          type: "Feature",
          geometry: { type: "LineString", coordinates: currentPoints },
          properties: {},
        });
        if (dragPoint) {
          features.push({
            type: "Feature",
            geometry: {
              type: "LineString",
              coordinates: [currentPoints[currentPoints.length - 1], dragPoint],
            },
            properties: { isPreview: true },
          });
          features.push({
            type: "Feature",
            geometry: {
              type: "LineString",
              coordinates: [dragPoint, currentPoints[0]],
            },
            properties: { isPreview: true },
          });
        }
      }
    }
    if (drawMode === "CIRCLE" && circleCenter) {
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: circleCenter },
        properties: {},
      });
    }
    return { type: "FeatureCollection", features };
  };

  return {
    drawMode,
    setDrawMode: handleDrawModeChange,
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
  };
};
