import React from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { Check } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

interface Props {
  completada: boolean;
  onPress: () => void;
}

export default function StateButton({ completada, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: completada ? colors.accent : colors.border,
          borderColor: completada ? colors.accent : "transparent",
        },
      ]}
      activeOpacity={0.7}
    >
      {completada && <Check size={20} color="#000" strokeWidth={3} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
});
