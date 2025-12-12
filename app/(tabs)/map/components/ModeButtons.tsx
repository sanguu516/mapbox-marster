// 도형 그리기 도구 및 지도 타입 전환을 위한 모드 버튼

import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles";
import type { DrawMode, MapType } from "../types";

interface ModeButtonsProps {
  drawMode: DrawMode;
  mapType: MapType;
  onDrawModeChange: (mode: DrawMode) => void;
  onMapTypeToggle: () => void;
  onHaptic: (style: "light" | "medium") => void;
}

export const ModeButtons = ({
  drawMode,
  mapType,
  onDrawModeChange,
  onMapTypeToggle,
  onHaptic,
}: ModeButtonsProps) => {
  const renderModeButton = (
    mode: "LINE" | "CIRCLE" | "POLYGON",
    icon: keyof typeof Ionicons.glyphMap,
    label: string
  ) => {
    const isActive = drawMode === mode;
    return (
      <TouchableOpacity
        style={[styles.modeBtn, isActive && styles.modeBtnActive]}
        onPress={() => {
          onDrawModeChange(mode);
          onHaptic("light");
        }}
      >
        <Ionicons
          name={icon}
          size={20}
          color={isActive ? "#007AFF" : "#8E8E93"}
        />
        <Text style={[styles.modeLabel, isActive && styles.modeLabelActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.modeRow}>
      {renderModeButton("LINE", "git-branch-outline", "Line")}
      {renderModeButton("CIRCLE", "radio-button-off", "Circle")}
      {renderModeButton("POLYGON", "shapes-outline", "Poly")}

      <View
        style={{
          width: 1,
          backgroundColor: "#E5E5EA",
          marginHorizontal: 8,
        }}
      />

      <TouchableOpacity
        style={[styles.modeBtn, mapType !== "NORMAL" && styles.modeBtnActive]}
        onPress={() => {
          onMapTypeToggle();
          onHaptic("medium");
        }}
      >
        <Ionicons
          name={
            mapType === "NORMAL"
              ? "map-outline"
              : mapType === "SATELLITE"
              ? "earth"
              : "image-outline"
          }
          size={20}
          color={mapType !== "NORMAL" ? "#007AFF" : "#8E8E93"}
        />
        <Text
          style={[
            styles.modeLabel,
            mapType !== "NORMAL" && styles.modeLabelActive,
          ]}
        >
          {mapType === "NORMAL"
            ? "Map"
            : mapType === "SATELLITE"
            ? "Sat"
            : "3D"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
