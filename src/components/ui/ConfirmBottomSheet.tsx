import React, { useCallback, useMemo, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import BottomSheet from "@gorhom/bottom-sheet";
import { AlertTriangle, X } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import AppBottomSheet from "./AppBottomSheet";

interface Props {
  visible: boolean;
  titulo: string;
  mensaje: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmBottomSheet({
  visible,
  titulo,
  mensaje,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  destructive,
  onConfirm,
  onCancel,
}: Props) {
  const { colors } = useTheme();
  const sheetRef = useRef<BottomSheet>(null);

  const snapPoints = useMemo(() => [320], []);

  if (!visible) return null;

  return (
    <AppBottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      enableContentPanningGesture
      enablePanDownToClose
      enableHandlePanningGesture
      onClose={onCancel}
      keyboardBehavior="interactive"
      androidKeyboardInputMode="adjustPan"
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.iconRow,
          {
            backgroundColor: destructive
              ? "rgba(239,68,68,0.12)"
              : colors.accentGlass,
          },
        ]}
      >
        <AlertTriangle
          size={28}
          color={destructive ? colors.error : colors.accent}
        />
      </View>

      <Text style={[styles.titulo, { color: colors.text }]}>{titulo}</Text>
      <Text style={[styles.mensaje, { color: colors.textSecondary }]}>
        {mensaje}
      </Text>

      <View style={styles.buttons}>
        <TouchableOpacity
          onPress={onCancel}
          style={[
            styles.btnCancel,
            { backgroundColor: colors.inputBg, borderColor: colors.border },
          ]}
          activeOpacity={0.7}
        >
          <X size={16} color={colors.textSecondary} />
          <Text style={[styles.btnText, { color: colors.textSecondary }]}>
            {cancelText}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onConfirm}
          style={[
            styles.btnConfirm,
            { backgroundColor: destructive ? colors.error : colors.accent },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.btnText,
              { color: destructive ? "#fff" : "#000", fontWeight: "700" },
            ]}
          >
            {confirmText}
          </Text>
        </TouchableOpacity>
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 16,
    alignItems: "center",
  },
  iconRow: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  titulo: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  mensaje: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  btnCancel: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  btnConfirm: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { fontSize: 15, fontWeight: "600" },
});
