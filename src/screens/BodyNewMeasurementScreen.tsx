import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ArrowLeft,
  Scale,
  Heart,
  Activity,
  Brain,
  Flame,
  BicepsFlexed,
  HeartPulse,
  Plus,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import {
  getPref,
  insertMedicion,
  getAllMediciones,
  MedicionCorporal,
} from "../database/database";
import { ProfileStackParamList } from "../navigation/ProfileNavigator";

function calcularEdad(birthdayStr: string | null): number {
  if (!birthdayStr) return 0;
  const parts = birthdayStr.split("/");
  if (parts.length !== 3) return 0;
  const bd = new Date(+parts[2], +parts[1] - 1, +parts[0]);
  const hoy = new Date();
  let edad = hoy.getFullYear() - bd.getFullYear();
  const m = hoy.getMonth() - bd.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < bd.getDate())) edad--;
  return edad;
}

function calcularBMI(peso: number, altura: number): number {
  if (!peso || !altura) return 0;
  return Math.round((peso / ((altura / 100) * (altura / 100))) * 10) / 10;
}

function calcularBMR(
  peso: number,
  altura: number,
  edad: number,
  sexo: string
): number {
  if (!peso || !altura || !edad) return 0;
  const base = 10 * peso + 6.25 * altura - 5 * edad;
  const val = sexo === "masculino" ? base + 5 : base - 161;
  return Math.round(val);
}

const clamp = (v: string, max: number) => {
  const n = parseFloat(v);
  if (isNaN(n) || n < 0) return "";
  if (n > max) return String(max);
  return v;
};

export default function BodyNewMeasurementScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();

  const [altura, setAltura] = useState("");
  const [sexo, setSexo] = useState("");
  const [birthday, setBirthday] = useState("");
  const [ultimas, setUltimas] = useState<MedicionCorporal[]>([]);

  const [formPeso, setFormPeso] = useState("");
  const [formGrasa, setFormGrasa] = useState("");
  const [formMusculo, setFormMusculo] = useState("");
  const [formVisceral, setFormVisceral] = useState("");
  const [formBodyAge, setFormBodyAge] = useState("");

  useEffect(() => {
    (async () => {
      const [h, s, b, lista] = await Promise.all([
        getPref("altura"),
        getPref("sexo"),
        getPref("userBirthday"),
        getAllMediciones(),
      ]);
      setAltura(h ?? "");
      setSexo(s ?? "");
      setBirthday(b ?? "");
      setUltimas(lista.slice(0, 3));
    })();
  }, []);

  const edad = calcularEdad(birthday);
  const pesoNum = parseFloat(formPeso) || 0;
  const alturaNum = parseFloat(altura) || 0;
  const bmi = calcularBMI(pesoNum, alturaNum);
  const bmr = calcularBMR(pesoNum, alturaNum, edad, sexo);

  const guardar = async () => {
    if (!formPeso) {
      Alert.alert("Campo requerido", "El peso es obligatorio.");
      return;
    }
    const fecha = new Date().toISOString().split("T")[0];
    await insertMedicion({
      fecha,
      peso: pesoNum || null,
      grasa_corporal: parseFloat(formGrasa) || null,
      masa_muscular: parseFloat(formMusculo) || null,
      grasa_visceral: parseFloat(formVisceral) || null,
      bmi: bmi || null,
      rm_kcal: bmr || null,
      body_age: parseFloat(formBodyAge) || null,
    });
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.titulo, { color: colors.text }]}>Nueva medición</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Form */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.formGrid}>
            <View style={styles.formItem}>
              <Text style={[styles.formLabel, { color: colors.textSecondary }]}>
                <Scale size={12} color={colors.textSecondary} /> Peso (kg) *
              </Text>
              <TextInput
                value={formPeso}
                onChangeText={setFormPeso}
                keyboardType="numeric"
                placeholder="0.0"
                placeholderTextColor={colors.textSecondary}
                style={[styles.formInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                autoFocus
              />
            </View>
            <View style={styles.formItem}>
              <Text style={[styles.formLabel, { color: colors.textSecondary }]}>
                <Heart size={12} color={colors.textSecondary} /> Grasa %
              </Text>
              <TextInput
                value={formGrasa}
                onChangeText={(v) => setFormGrasa(clamp(v, 100))}
                keyboardType="numeric"
                placeholder="0–100"
                placeholderTextColor={colors.textSecondary}
                style={[styles.formInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              />
            </View>
            <View style={styles.formItem}>
              <Text style={[styles.formLabel, { color: colors.textSecondary }]}>
                <BicepsFlexed size={12} color={colors.textSecondary} /> Músculo %
              </Text>
              <TextInput
                value={formMusculo}
                onChangeText={(v) => setFormMusculo(clamp(v, 100))}
                keyboardType="numeric"
                placeholder="0–100"
                placeholderTextColor={colors.textSecondary}
                style={[styles.formInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              />
            </View>
            <View style={styles.formItem}>
              <Text style={[styles.formLabel, { color: colors.textSecondary }]}>
                <Activity size={12} color={colors.textSecondary} /> G. Visceral
              </Text>
              <TextInput
                value={formVisceral}
                onChangeText={(v) => setFormVisceral(clamp(v, 60))}
                keyboardType="numeric"
                placeholder="0–60"
                placeholderTextColor={colors.textSecondary}
                style={[styles.formInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              />
            </View>
            <View style={styles.formItem}>
              <Text style={[styles.formLabel, { color: colors.textSecondary }]}>
                <HeartPulse size={12} color={colors.textSecondary} /> Body Age
              </Text>
              <TextInput
                value={formBodyAge}
                onChangeText={setFormBodyAge}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                style={[styles.formInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              />
            </View>
          </View>

          <View style={[styles.previewBox, { backgroundColor: colors.accentGlass, borderColor: colors.border }]}>
            <View style={styles.previewRow}>
              <Brain size={14} color={colors.accent} />
              <Text style={[styles.previewText, { color: colors.text }]}>
                BMI: <Text style={{ fontWeight: "700" }}>{bmi || "—"}</Text>
              </Text>
            </View>
            <View style={styles.previewRow}>
              <Flame size={14} color={colors.accent} />
              <Text style={[styles.previewText, { color: colors.text }]}>
                BMR: <Text style={{ fontWeight: "700" }}>{bmr || "—"}</Text> kcal/día
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={guardar}
            style={[styles.guardarBtn, { backgroundColor: colors.accent, opacity: formPeso ? 1 : 0.4 }]}
            disabled={!formPeso}
            activeOpacity={0.7}
          >
            <Plus size={20} color="#000" />
            <Text style={styles.guardarText}>Guardar medición</Text>
          </TouchableOpacity>
        </View>

        {/* Last 3 measurements */}
        {ultimas.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Últimas 3 mediciones</Text>
            {ultimas.map((m) => (
              <View key={m.id} style={[styles.ultRow, { borderBottomColor: colors.borderSubtle }]}>
                <Text style={[styles.ultFecha, { color: colors.textSecondary }]}>{m.fecha}</Text>
                <Text style={[styles.ultPeso, { color: colors.text }]}>{m.peso ?? "—"} kg</Text>
                {m.grasa_corporal && (
                  <Text style={[styles.ultDetalle, { color: colors.textSecondary }]}>
                    Grasa: {m.grasa_corporal}% | BMI: {m.bmi ?? "—"}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  titulo: { flex: 1, fontSize: 20, fontWeight: "700", textAlign: "center" },
  scroll: { padding: 16, paddingBottom: 48 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  cardTitle: { fontSize: 13, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },

  // Last 3
  ultRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  ultFecha: { fontSize: 11 },
  ultPeso: { fontSize: 16, fontWeight: "700", marginTop: 1 },
  ultDetalle: { fontSize: 11, marginTop: 1 },

  // Form
  formGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  formItem: { width: "46%" },
  formLabel: { fontSize: 12, fontWeight: "500", marginBottom: 4 },
  formInput: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: "600",
  },
  autoValue: { fontSize: 15, fontWeight: "600" },
  previewBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  previewText: { fontSize: 14 },
  guardarBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 12,
    marginTop: 16,
  },
  guardarText: { color: "#000", fontWeight: "700", fontSize: 16 },
});
