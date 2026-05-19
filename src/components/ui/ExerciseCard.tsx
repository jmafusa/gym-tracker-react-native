import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { Ejercicio } from "../../types";
import StateButton from "../atoms/StateButton";
import NumericInput from "../atoms/NumericInput";

interface Props {
  ejercicio: Ejercicio;
  onToggleSerie: (serieId: string) => void;
  onUpdateSerie: (
    serieId: string,
    field: "repeticiones" | "peso",
    value: number
  ) => void;
}

export default function ExerciseCard({
  ejercicio,
  onToggleSerie,
  onUpdateSerie,
}: Props) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border,
            backgroundColor: colors.borderSubtle,
          },
        ]}
      >
        <Text style={[styles.nombre, { color: colors.text }]}>
          {ejercicio.nombre}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.colHeaders}>
          <View style={{ width: 36 }} />
          <Text style={[styles.colText, { color: colors.textSecondary }]}>
            Series
          </Text>
          <Text style={[styles.colText, { color: colors.textSecondary }]}>
            Reps
          </Text>
          <Text style={[styles.colText, { color: colors.textSecondary }]}>
            Kg
          </Text>
          <View style={{ width: 48 }} />
        </View>

        {ejercicio.series.map((serie) => (
          <View
            key={serie.id}
            style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
          >
            <Text style={[styles.numero, { color: colors.textSecondary }]}>
              {serie.numero}
            </Text>
            <View style={styles.cell}>
              <NumericInput
                value={serie.repeticiones}
                onChange={(v) => onUpdateSerie(serie.id, "repeticiones", v)}
              />
            </View>
            <View style={styles.cell}>
              <NumericInput
                value={serie.peso}
                onChange={(v) => onUpdateSerie(serie.id, "peso", v)}
                suffix="kg"
              />
            </View>
            <View style={styles.stateCell}>
              <StateButton
                completada={serie.completada}
                onPress={() => onToggleSerie(serie.id)}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  nombre: { fontSize: 17, fontWeight: "700" },
  body: { paddingHorizontal: 6, paddingVertical: 6 },
  colHeaders: {
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
  },
  colText: { flex: 1, fontSize: 11, textAlign: "center", fontWeight: "500" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  numero: {
    width: 36,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  cell: { flex: 1, alignItems: "center" },
  stateCell: { width: 48, alignItems: "center", justifyContent: "center" },
});
