import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface Props {
  segundos: number;
}

export default function TimerDisplay({ segundos }: Props) {
  const { colors } = useTheme();
  const min = Math.floor(segundos / 60);
  const sec = segundos % 60;
  const formatted = `${String(min).padStart(2, "0")}:${String(sec).padStart(
    2,
    "0"
  )}`;
  const urgent = segundos > 0 && segundos <= 10;

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          styles.text,
          { color: urgent ? colors.error : colors.accent },
        ]}
      >
        {formatted}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center" },
  text: {
    fontSize: 64,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
