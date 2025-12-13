// 드론 상태 정보를 표시하는 패널 컴포넌트
import { BlurView } from "expo-blur";
import { StyleSheet, Text, View } from "react-native";
import { Fonts, Layout } from "../constants/theme";
import type { DronePosition, DroneStatus } from "../types/drone";

interface DroneStatusPanelProps {
  position: DronePosition;
  status: DroneStatus;
}

export const DroneStatusPanel = ({
  position,
  status,
}: DroneStatusPanelProps) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View style={styles.wrapper}>
      <BlurView
        intensity={Layout.glass.intensity}
        tint="light"
        style={styles.container}
      >
        <View style={styles.row}>
          <StatusItem
            label="Speed"
            value={`${status.speed.toFixed(0)} km/h`}
            icon="speedometer-outline"
            unit="km/h"
          />
          <StatusItem
            label="Alt"
            value={`${position.altitude.toFixed(0)} m`}
            icon="arrow-up-outline"
            unit="m"
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <StatusItem
            label="Battery"
            value={`${status.battery.toFixed(0)}%`}
            icon="battery-charging-outline"
            unit="%"
            highlight={status.battery < 20}
          />
          <StatusItem
            label="Flight Time"
            value={formatTime(status.flightTime)}
            icon="timer-outline"
            unit=""
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.coordRow}>
          <Text style={styles.coordLabel}>GPS</Text>
          <Text style={styles.coordValue}>
            {position.coordinate[1].toFixed(5)}N,{" "}
            {position.coordinate[0].toFixed(5)}E
          </Text>
        </View>
      </BlurView>
    </View>
  );
};

interface StatusItemProps {
  label: string;
  value: string;
  icon: string;
  unit?: string;
  highlight?: boolean;
}

const StatusItem = ({ label, value, highlight }: StatusItemProps) => {
  // Value parsing logic for cleaner display if needed, but keeping it simple
  return (
    <View style={styles.statusItem}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, highlight && styles.highlight]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 60,
    left: 20,
    width: 160, // Slightly wider for better spacing
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 15,
  },
  container: {
    borderRadius: Layout.borderRadius.xl, // More rounded (32px)
    padding: 18,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.7)", // Stronger glassmorphism
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  statusItem: {
    flex: 1,
    alignItems: "flex-start",
  },
  label: {
    fontSize: 9, // Smaller, less important
    color: "#8E8E93",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 20, // Much larger for hierarchy
    color: "#000",
    fontWeight: "800", // Extra bold
    fontFamily: Fonts?.rounded,
  },
  highlight: {
    color: "#FF3B30",
  },
  divider: {
    height: 0.5,
    backgroundColor: "rgba(0,0,0,0.08)",
    marginVertical: 10,
  },
  coordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  coordLabel: {
    fontSize: 9,
    color: "#8E8E93",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  coordValue: {
    fontSize: 10,
    color: "#333",
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});
