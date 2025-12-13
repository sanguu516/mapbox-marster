// 그리기 및 지도 모드 선택 버튼
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Text, TouchableOpacity, View } from "react-native";
import { Layout } from "../constants/theme";
import { styles } from "../styles/mapStyles";
import type { DrawMode, MapType } from "../types/mapTypes";

interface ModeButtonsProps {
  drawMode: DrawMode;
  mapType: MapType;
  onDrawModeChange: (mode: DrawMode) => void;
  onMapTypeToggle: () => void;
  onFilterPress: () => void;
  onHaptic: () => void;
}

export const ModeButtons = ({
  drawMode,
  mapType,
  onDrawModeChange,
  onMapTypeToggle,
  onFilterPress,
  onHaptic,
}: ModeButtonsProps) => {
  const handleModeChange = (mode: DrawMode) => {
    onHaptic();
    onDrawModeChange(mode);
  };

  return (
    <View style={styles.controlBarWrapper}>
      <BlurView
        intensity={Layout.glass.intensity}
        tint="light"
        style={styles.controlBar}
      >
        {/* Draw Modes */}
        <View style={styles.modeRow}>
          <ModeBtn
            label="Explore"
            icon="map-outline"
            isActive={drawMode === "NONE"}
            onPress={() => handleModeChange("NONE")}
          />
          <ModeBtn
            label="Line"
            icon="analytics-outline"
            isActive={drawMode === "LINE"}
            onPress={() => handleModeChange("LINE")}
          />
          <ModeBtn
            label="Polygon"
            icon="shapes-outline"
            isActive={drawMode === "POLYGON"}
            onPress={() => handleModeChange("POLYGON")}
          />
          <ModeBtn
            label="Circle"
            icon="ellipse-outline"
            isActive={drawMode === "CIRCLE"}
            onPress={() => handleModeChange("CIRCLE")}
          />
        </View>

        <View style={styles.actionDivider} />

        {/* Bottom Actions: Filter & Map Type */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => {
              onHaptic();
              onFilterPress();
            }}
          >
            <Ionicons name="layers-outline" size={20} color="#007AFF" />
            <Text style={styles.filterLabel}>Layers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mapTypeBtn}
            onPress={() => {
              onHaptic();
              onMapTypeToggle();
            }}
          >
            <Ionicons name="globe-outline" size={20} color="#007AFF" />
            <Text style={styles.mapTypeLabel}>
              {mapType === "NORMAL"
                ? "Standard"
                : mapType === "SATELLITE"
                ? "Satellite"
                : "Terrain"}
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#C7C7CC" />
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};

// ... Helper component remains same but styled with new prop if needed
const ModeBtn = ({
  label,
  icon,
  isActive,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  isActive: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={[styles.modeBtn, isActive && styles.modeBtnActive]}
    onPress={onPress}
  >
    <Ionicons name={icon} size={24} color={isActive ? "#007AFF" : "#8E8E93"} />
    <Text style={[styles.modeLabel, isActive && styles.modeLabelActive]}>
      {label}
    </Text>
  </TouchableOpacity>
);
