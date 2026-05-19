import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Timer, Plus, SkipForward } from "lucide-react-native";
import TimerDisplay from "../atoms/TimerDisplay";
import { useTheme } from "../../context/ThemeContext";

interface Props {
  segundos: number;
  activo: boolean;
  onIniciar: (seg?: number) => void;
  onSaltar: () => void;
  onAgregar30: () => void;
}

export default function RestTimerBar({
  segundos,
  activo,
  onIniciar,
  onSaltar,
  onAgregar30,
}: Props) {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.bar, { backgroundColor: colors.tabBar, borderTopColor: colors.border }]}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <Timer size={16} color={colors.textSecondary} />
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Descanso
          </Text>
        </View>
        {!activo && (
          <TouchableOpacity
            onPress={() => onIniciar()}
            style={[
              styles.iniciarBtn,
              { backgroundColor: colors.accent },
            ]}
            activeOpacity={0.7}
          >
            <Timer size={16} color="#000" />
            <Text style={styles.iniciarText}>Iniciar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.timerWrapper}>
        <TimerDisplay segundos={segundos} />
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          onPress={onAgregar30}
          style={[styles.actionBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Plus size={18} color={colors.text} />
          <Text style={[styles.actionText, { color: colors.text }]}>30s</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onSaltar}
          style={[styles.actionBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <SkipForward size={18} color={colors.text} />
          <Text style={[styles.actionText, { color: colors.text }]}>
            Saltar
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  label: { fontSize: 14, fontWeight: "500" },
  iniciarBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
  },
  iniciarText: { color: "#000", fontWeight: "700", fontSize: 14 },
  timerWrapper: { alignItems: "center", marginBottom: 8 },
  buttons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 48,
    minWidth: 100,
    justifyContent: "center",
  },
  actionText: { fontWeight: "600", fontSize: 14 },
});
