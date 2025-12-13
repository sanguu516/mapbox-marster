// 드론 시뮬레이션 제어 버튼
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Layout } from "../constants/theme";

interface DroneControlsProps {
  isPlaying: boolean;
  onTogglePlayPause: () => void;
  onReset: () => void;
}

export const DroneControls = ({
  isPlaying,
  onTogglePlayPause,
  onReset,
}: DroneControlsProps) => {
  return (
    <View style={styles.container}>
      {/* Play/Pause Button - Prominent */}
      <TouchableOpacity
        style={[styles.buttonWrapper, styles.playButtonWrapper]}
        onPress={onTogglePlayPause}
        activeOpacity={0.8}
      >
        <BlurView
          intensity={Layout.glass.intensity}
          tint="light"
          style={styles.buttonContent}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={32}
            color="#007AFF"
          />
        </BlurView>
      </TouchableOpacity>

      {/* Reset Button - Secondary */}
      <TouchableOpacity
        style={styles.buttonWrapper}
        onPress={onReset}
        activeOpacity={0.8}
      >
        <BlurView
          intensity={Layout.glass.intensity}
          tint="light"
          style={styles.buttonContent}
        >
          <Ionicons name="refresh-outline" size={24} color="#007AFF" />
        </BlurView>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 50,
    alignSelf: "center", // Center horizontally - floating pill design
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    zIndex: 100,
  },
  buttonWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
    overflow: "hidden",
  },
  playButtonWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 15,
  },
  buttonContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.75)", // Stronger glassmorphism
  },
});
