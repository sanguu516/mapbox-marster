// 지도 하단 컨트롤 바 (실행/취소/리셋)
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Text, TouchableOpacity, View } from "react-native";
import { Layout } from "../constants/theme";
import { styles } from "../styles/mapStyles";

interface ControlBarProps {
  currentPointsCount: number;
  onUndo: () => void;
  onComplete: () => void;
  onReset: () => void;
}

export const ControlBar = ({
  currentPointsCount,
  onUndo,
  onComplete,
  onReset,
}: ControlBarProps) => {
  if (currentPointsCount === 0) return null;

  return (
    <View style={styles.controlBarWrapper}>
      <BlurView
        intensity={Layout.glass.intensity}
        tint="light"
        style={styles.controlBar}
      >
        <View style={styles.actionRow}>
          <TouchableOpacity onPress={onUndo} style={styles.iconBtn}>
            <Ionicons name="arrow-undo" size={20} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity onPress={onComplete} style={styles.mainActionBtn}>
            <Text style={styles.mainActionText}>Complete</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onReset} style={styles.iconBtn}>
            <Ionicons name="close" size={24} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};
