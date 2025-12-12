// 도형 그리기 작업을 위한 액션 버튼이 있는 컨트롤 바

import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles";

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
  return (
    <>
      <View style={styles.actionDivider} />
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.iconBtn} onPress={onUndo}>
          <Ionicons name="arrow-undo" size={22} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.mainActionBtn,
            currentPointsCount < 2 && { opacity: 0.5 },
          ]}
          disabled={currentPointsCount < 2}
          onPress={onComplete}
        >
          <Text style={styles.mainActionText}>Add Region</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={onReset}>
          <Ionicons name="trash-outline" size={22} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </>
  );
};
