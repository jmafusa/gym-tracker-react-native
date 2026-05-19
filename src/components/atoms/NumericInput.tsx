import React, { useRef } from "react";
import { TextInput, Text, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  suffix?: string;
}

export default function NumericInput({
  value,
  onChange,
  label,
  suffix,
}: Props) {
  const { colors } = useTheme();
  const inputRef = useRef<TextInput>(null);

  return (
    <View style={styles.wrapper}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}
      <TextInput
        ref={inputRef}
        value={value === 0 ? "" : String(value)}
        onChangeText={(t) => {
          const num = parseInt(t.replace(/[^0-9]/g, ""), 10);
          onChange(isNaN(num) ? 0 : num);
        }}
        keyboardType="numeric"
        style={[
          styles.input,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholderTextColor={colors.textSecondary}
        placeholder="0"
        selectTextOnFocus
      />
      {suffix && (
        <Text style={[styles.suffix, { color: colors.textSecondary }]}>
          {suffix}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center" },
  label: { fontSize: 11, marginBottom: 2 },
  input: {
    width: 52,
    height: 44,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    borderRadius: 10,
    borderWidth: 1,
  },
  suffix: { fontSize: 11, marginTop: 2 },
});
