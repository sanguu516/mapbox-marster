import { Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { AIRSPACE_CONFIG } from "../constants/airspace";

interface AirspaceFilterPanelProps {
  visibility: Record<string, boolean>;
  onToggle: (id: string) => void;
  onClose: () => void;
}

export const AirspaceFilterPanel = ({
  visibility,
  onToggle,
  onClose,
}: AirspaceFilterPanelProps) => {
  useEffect(() => {
    console.log("✅ AirspaceFilterPanel mounted");
    console.log("Visibility state:", visibility);
    console.log("AIRSPACE_CONFIG:", AIRSPACE_CONFIG);
  }, []);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={true}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>공역 유형 선택</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.headerDivider} />

          {/* List */}
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {AIRSPACE_CONFIG.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.row,
                  index === AIRSPACE_CONFIG.length - 1 && styles.lastRow,
                ]}
              >
                <View style={styles.labelContainer}>
                  <View
                    style={[
                      styles.colorIndicator,
                      { backgroundColor: item.color },
                    ]}
                  />
                  <Text style={styles.label}>{item.label}</Text>
                </View>
                <Switch
                  value={visibility[item.id] ?? true}
                  onValueChange={() => {
                    console.log(`Toggle ${item.id}: ${!visibility[item.id]}`);
                    onToggle(item.id);
                  }}
                  trackColor={{
                    false: "#3A3A3C",
                    true: item.color,
                  }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#3A3A3C"
                  style={styles.switch}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  overlayTouchable: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  container: {
    width: 340,
    maxHeight: 600,
    backgroundColor: "#2C2C2E",
    borderRadius: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerDivider: {
    height: 0.5,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    marginHorizontal: 24,
    marginBottom: 8,
  },
  scrollView: {
    maxHeight: 500,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 14,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 17,
    color: "#FFFFFF",
    fontWeight: "500",
    letterSpacing: -0.3,
    flex: 1,
  },
  switch: {
    transform: Platform.OS === "ios" ? [{ scale: 0.9 }] : [],
  },
});
