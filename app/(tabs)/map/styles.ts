// 지도 컴포넌트를 위한 중앙화된 스타일

import { Dimensions, Platform, StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
  },
  page: {
    flex: 1,
    backgroundColor: "#000",
  },
  mapContainer: {
    flex: 1,
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
    overflow: "hidden",
  },
  map: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bottomContainer: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  controlBar: {
    padding: 16,
    backgroundColor:
      Platform.OS === "android" ? "rgba(255,255,255,0.95)" : undefined,
  },
  modeRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  modeBtn: {
    alignItems: "center",
    padding: 8,
    borderRadius: 12,
  },
  modeBtnActive: {
    backgroundColor: "rgba(0,122,255,0.1)",
  },
  modeLabel: {
    fontSize: 12,
    marginTop: 4,
    color: "#8E8E93",
    fontWeight: "500",
  },
  modeLabelActive: {
    color: "#007AFF",
    fontWeight: "600",
  },
  actionDivider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: 8,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.03)",
    justifyContent: "center",
    alignItems: "center",
  },
  mainActionBtn: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  mainActionText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
