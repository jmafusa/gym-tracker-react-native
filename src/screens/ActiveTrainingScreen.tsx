import React, { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus, Play, Square } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppContext } from "../context/AppContext";
import { useRestTimer } from "../hooks/useRestTimer";
import { getLastSessionData, saveWorkout } from "../database/database";
import { Ejercicio, Serie } from "../types";
import ExerciseCard from "../components/ui/ExerciseCard";
import RestTimerBar from "../components/ui/RestTimerBar";

function generarId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function ActiveTrainingScreen() {
  const { colors } = useTheme();
  const { state, dispatch, progreso } = useAppContext();
  const timer = useRestTimer(90);
  const insets = useSafeAreaInsets();

  const [nombreRutina, setNombreRutina] = useState("");
  const [nuevoEjercicio, setNuevoEjercicio] = useState("");

  const agregarEjercicio = useCallback(async () => {
    const nombre = nuevoEjercicio.trim();
    if (!nombre) return;

    const last = await getLastSessionData(nombre);
    const series: Serie[] = Array.from({ length: 4 }, (_, i) => ({
      id: generarId(),
      numero: i + 1,
      repeticiones: last?.repeticiones ?? 10,
      peso: last?.peso ?? 20,
      completada: false,
    }));

    const ejercicio: Ejercicio = { id: generarId(), nombre, series };
    dispatch({ type: "ADD_EJERCICIO", ejercicio });
    setNuevoEjercicio("");
  }, [nuevoEjercicio, dispatch]);

  const finalizarEntrenamiento = useCallback(async () => {
    const grouped: Record<
      string,
      { nombre: string; series: number; repeticiones: number; peso: number }
    > = {};

    for (const ejercicio of state.ejercicios) {
      const completadas = ejercicio.series.filter((s) => s.completada);
      if (completadas.length === 0) continue;
      const reps = Math.round(
        completadas.reduce((a, s) => a + s.repeticiones, 0) /
          completadas.length
      );
      const peso = Math.max(...completadas.map((s) => s.peso));
      grouped[ejercicio.nombre] = {
        nombre: ejercicio.nombre,
        series: completadas.length,
        repeticiones: reps,
        peso,
      };
    }

    const datos = Object.values(grouped);
    if (datos.length === 0) {
      Alert.alert("Sin datos", "No hay series completadas para guardar.");
      return;
    }
    await saveWorkout(state.tipoRutina, datos);
    dispatch({ type: "FINISH_WORKOUT" });
    Alert.alert("Guardado", "Entrenamiento guardado correctamente.");
  }, [state, dispatch]);

  if (!state.activo) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View
          style={[
            styles.inicioCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.surfaceGlassBorder,
            },
          ]}
        >
          <Text style={[styles.inicioTitulo, { color: colors.text }]}>
            Nuevo Entrenamiento
          </Text>
          <TextInput
            value={nombreRutina}
            onChangeText={setNombreRutina}
            placeholder="Nombre de la rutina"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.inputRutina,
              {
                backgroundColor: colors.inputBg,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
          <TouchableOpacity
            onPress={() => {
              if (nombreRutina.trim()) {
                dispatch({ type: "START_WORKOUT", tipoRutina: nombreRutina.trim() });
              }
            }}
            style={[
              styles.botonComenzar,
              {
                backgroundColor: nombreRutina.trim() ? colors.accent : colors.border,
              },
            ]}
            disabled={!nombreRutina.trim()}
            activeOpacity={0.7}
          >
            <Play size={20} color={nombreRutina.trim() ? "#000" : colors.textSecondary} />
            <Text
              style={[
                styles.botonComenzarText,
                { color: nombreRutina.trim() ? "#000" : colors.textSecondary },
              ]}
            >
              Comenzar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 220 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.addRow}>
          <TextInput
            value={nuevoEjercicio}
            onChangeText={setNuevoEjercicio}
            placeholder="Agregar ejercicio..."
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.inputEjercicio,
              {
                backgroundColor: colors.inputBg,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            onSubmitEditing={agregarEjercicio}
          />
          <TouchableOpacity
            onPress={agregarEjercicio}
            style={[styles.botonAgregar, { backgroundColor: colors.accent }]}
            activeOpacity={0.7}
          >
            <Plus size={22} color="#000" />
          </TouchableOpacity>
        </View>

        {state.ejercicios.map((ejercicio) => (
          <ExerciseCard
            key={ejercicio.id}
            ejercicio={ejercicio}
            onToggleSerie={(serieId) =>
              dispatch({ type: "TOGGLE_SERIE", ejercicioId: ejercicio.id, serieId })
            }
            onUpdateSerie={(serieId, field, value) =>
              dispatch({ type: "UPDATE_SERIE", ejercicioId: ejercicio.id, serieId, field, value })
            }
          />
        ))}

        {state.ejercicios.length > 0 && (
          <TouchableOpacity
            onPress={finalizarEntrenamiento}
            style={[styles.botonFinalizar, { backgroundColor: colors.accent }]}
            activeOpacity={0.7}
          >
            <Square size={18} color="#000" />
            <Text style={styles.botonFinalizarText}>
              Finalizar Entrenamiento
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <RestTimerBar
        segundos={timer.segundos}
        activo={timer.activo}
        onIniciar={timer.iniciar}
        onSaltar={timer.saltar}
        onAgregar30={timer.agregar30}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 },
  inicioCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  inicioTitulo: { fontSize: 24, fontWeight: "700", marginBottom: 24 },
  inputRutina: {
    width: "100%",
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 16,
  },
  botonComenzar: {
    width: "100%",
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  botonComenzarText: { fontSize: 17, fontWeight: "700" },
  scroll: { flex: 1 },
  addRow: { flexDirection: "row", marginHorizontal: 16, marginBottom: 16, gap: 8 },
  inputEjercicio: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  botonAgregar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  botonFinalizar: {
    marginHorizontal: 16,
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  botonFinalizarText: { color: "#000", fontWeight: "700", fontSize: 16 },
});
