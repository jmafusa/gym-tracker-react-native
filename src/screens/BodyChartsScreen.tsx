import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LineChart } from "react-native-gifted-charts";
import {
  ArrowLeft,
  Scale,
  Activity,
  Heart,
  BicepsFlexed,
  Brain,
  Flame,
  HeartPulse,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { getAllMediciones, MedicionCorporal } from "../database/database";
import { ProfileStackParamList } from "../navigation/ProfileNavigator";

const screenWidth = Dimensions.get("window").width;
const CHART_H = 180;
const ranges = ["7d", "30d", "3m", "1y"] as const;
type Range = (typeof ranges)[number];

const RANGE_DAYS: Record<Range, number> = {
  "7d": 7,
  "30d": 30,
  "3m": 90,
  "1y": 365,
};

const BMI_ZONES = [
  { label: "Obesidad", from: 30, to: 42, color: "#ef4444" },
  { label: "Sobrepeso", from: 25, to: 30, color: "#f97316" },
  { label: "Normal", from: 18.5, to: 25, color: "#22c55e" },
  { label: "Bajo peso", from: 0, to: 18.5, color: "#3b82f6" },
];

function formatLabel(fecha: string): string {
  const parts = fecha.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
  return fecha;
}

function filterData(data: MedicionCorporal[], range: Range): MedicionCorporal[] {
  const days = RANGE_DAYS[range];
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return data.filter((m) => new Date(m.fecha) >= cutoff).reverse();
}

export default function BodyChartsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();

  const [mediciones, setMediciones] = useState<MedicionCorporal[]>([]);
  const [range, setRange] = useState<Range>("30d");

  const loadData = useCallback(async () => {
    const lista = await getAllMediciones();
    setMediciones(lista);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadData);
    return unsubscribe;
  }, [navigation, loadData]);

  const filtered = useMemo(() => filterData(mediciones, range), [mediciones, range]);

  const weightData = filtered.filter((m) => m.peso).map((m) => ({
    value: m.peso!,
    label: formatLabel(m.fecha),
  }));

  const fatData = filtered.filter((m) => m.grasa_corporal).map((m) => ({
    value: m.grasa_corporal!,
    label: formatLabel(m.fecha),
  }));

  const muscleData = filtered.filter((m) => m.masa_muscular).map((m) => ({
    value: m.masa_muscular!,
    label: formatLabel(m.fecha),
  }));

  const bmiData = filtered.filter((m) => m.bmi).map((m) => ({
    value: m.bmi!,
    label: formatLabel(m.fecha),
  }));

  const bmrData = filtered.filter((m) => m.rm_kcal).map((m) => ({
    value: m.rm_kcal!,
    label: formatLabel(m.fecha),
  }));

  const visceralData = filtered.filter((m) => m.grasa_visceral).map((m) => ({
    value: m.grasa_visceral!,
    label: formatLabel(m.fecha),
  }));

  const bodyAgeData = filtered.filter((m) => m.body_age).map((m) => ({
    value: m.body_age!,
    label: formatLabel(m.fecha),
  }));

  const chartWidth = screenWidth - 64;

  const pointerConfig = {
    pointerStripHeight: CHART_H,
    pointerStripColor: colors.textSecondary,
    pointerStripWidth: 1,
    pointerColor: colors.accent,
    radius: 6,
    pointerLabelWidth: 80,
    pointerLabelHeight: 32,
    autoAdjustPointerLabelPosition: true,
    pointerLabelComponent: (items: { value: number }[]) => (
      <View style={[styles.tooltip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.tooltipText, { color: colors.text }]}>
          {items[0]?.value ?? ""}
        </Text>
      </View>
    ),
  };

  const chartTheme = {
    color: colors.accent,
    thickness: 2,
    dataPointsColor: colors.accent,
    dataPointsRadius: 3,
    textColor: colors.textSecondary,
    textFontSize: 10,
    xAxisColor: colors.border,
    yAxisColor: colors.border,
    yAxisTextStyle: { color: colors.textSecondary, fontSize: 9 } as const,
    xAxisLabelTextStyle: { color: colors.textSecondary, fontSize: 9 } as const,
    noOfSections: 3,
    width: chartWidth,
    height: CHART_H,
    showVerticalLines: true,
    verticalLinesColor: colors.borderSubtle,
    rulesColor: colors.borderSubtle,
    backgroundColor: "transparent",
    curved: true,
    hideDataPoints: true,
    scrollToEnd: false,
    isAnimated: true,
    animationDuration: 400,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.titulo, { color: colors.text }]}>Composición Corporal</Text>
        <TouchableOpacity onPress={() => navigation.navigate("BodyHistory")} activeOpacity={0.7}>
          <Text style={[styles.histBtn, { color: colors.accent }]}>Historial</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Range selector */}
        <View style={styles.rangeRow}>
          {ranges.map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setRange(r)}
              style={[
                styles.rangeBtn,
                {
                  backgroundColor: range === r ? colors.accent : colors.inputBg,
                  borderColor: range === r ? colors.accent : colors.border,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text style={[styles.rangeText, { color: range === r ? "#000" : colors.textSecondary }]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Weight vs Fat */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Scale size={16} color={colors.accent} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Peso vs Grasa Corporal</Text>
          </View>
          {weightData.length < 2 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Se necesitan al menos 2 mediciones</Text>
          ) : (
            <LineChart
              data={weightData}
              secondaryData={fatData}
              {...chartTheme}
              color={colors.accent}
              dataPointsColor={colors.accent}
              secondaryLineConfig={{ color: "#f87171", dataPointsColor: "#f87171", thickness: 2, curved: true }}
              maxValue={Math.max(...weightData.map((d) => d.value)) * 1.15 || 100}
              pointerConfig={pointerConfig}
            />
          )}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
              <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Peso (kg)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#f87171" }]} />
              <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Grasa %</Text>
            </View>
          </View>
        </View>

        {/* Muscle */}
        {muscleData.length >= 2 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <BicepsFlexed size={16} color={colors.accent} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Masa Muscular</Text>
            </View>
            <LineChart
              data={muscleData}
              {...chartTheme}
              color="#818cf8"
              dataPointsColor="#818cf8"
              maxValue={Math.max(...muscleData.map((d) => d.value)) * 1.15 || 100}
              pointerConfig={pointerConfig}
            />
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: "#818cf8" }]} />
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Músculo %</Text>
              </View>
            </View>
          </View>
        )}

        {/* BMI */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Brain size={16} color={colors.accent} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Índice de Masa Corporal</Text>
          </View>
          {bmiData.length < 2 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Se necesitan al menos 2 mediciones</Text>
          ) : (
            <View>
              <LineChart
                data={bmiData}
                {...chartTheme}
                maxValue={42}
                noOfSections={3}
                yAxisLabelTexts={["0", "14", "28", "42"]}
                showReferenceLine1
                referenceLine1Value={18.5}
                referenceLine1Color="#3b82f6"
                referenceLine1Position="over"
                showReferenceLine2
                referenceLine2Value={25}
                referenceLine2Color="#22c55e"
                referenceLine2Position="over"
                pointerConfig={pointerConfig}
              />
              <View style={styles.legendRow}>
                {BMI_ZONES.map((z) => (
                  <View key={z.label} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: z.color }]} />
                    <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>{z.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* BMR */}
        {bmrData.length >= 2 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Flame size={16} color={colors.accent} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Metabolismo Basal</Text>
            </View>
            <View style={styles.bmrHeader}>
              <Text style={[styles.bmrValue, { color: colors.text }]}>
                {bmrData[bmrData.length - 1]?.value ?? "—"}
              </Text>
              <Text style={[styles.bmrUnit, { color: colors.textSecondary }]}>kcal/día</Text>
            </View>
            <LineChart
              data={bmrData}
              {...chartTheme}
              height={100}
              color="#a855f7"
              dataPointsColor="#a855f7"
              maxValue={Math.max(...bmrData.map((d) => d.value)) * 1.1 || 3000}
              pointerConfig={pointerConfig}
            />
          </View>
        )}

        {/* Visceral Fat */}
        {visceralData.length >= 2 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Activity size={16} color={colors.accent} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Grasa Visceral</Text>
            </View>
            <LineChart
              data={visceralData}
              {...chartTheme}
              color="#fb923c"
              dataPointsColor="#fb923c"
              maxValue={60}
              noOfSections={3}
              yAxisLabelTexts={["0", "20", "40", "60"]}
              pointerConfig={pointerConfig}
            />
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: "#fb923c" }]} />
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Nivel</Text>
              </View>
            </View>
          </View>
        )}

        {/* Body Age */}
        {bodyAgeData.length >= 2 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <HeartPulse size={16} color={colors.accent} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Edad Corporal</Text>
            </View>
            <View style={styles.bmrHeader}>
              <Text style={[styles.bmrValue, { color: colors.text }]}>
                {bodyAgeData[bodyAgeData.length - 1]?.value ?? "—"}
              </Text>
              <Text style={[styles.bmrUnit, { color: colors.textSecondary }]}>años</Text>
            </View>
            <LineChart
              data={bodyAgeData}
              {...chartTheme}
              height={120}
              color="#14b8a6"
              dataPointsColor="#14b8a6"
              maxValue={Math.max(...bodyAgeData.map((d) => d.value)) * 1.15 || 100}
              pointerConfig={pointerConfig}
            />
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
  histBtn: { fontSize: 14, fontWeight: "600" },
  scroll: { padding: 16, paddingBottom: 100 },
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
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: "600" },
  emptyText: { fontSize: 13, textAlign: "center", paddingVertical: 20 },

  // Range
  rangeRow: { flexDirection: "row", gap: 8, marginBottom: 16, justifyContent: "center" },
  rangeBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  rangeText: { fontSize: 13, fontWeight: "600" },

  // Legend
  legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 11 },

  // BMR header
  bmrHeader: { flexDirection: "row", alignItems: "baseline", gap: 8, marginBottom: 8 },
  bmrValue: { fontSize: 28, fontWeight: "700" },
  bmrUnit: { fontSize: 13 },

  // Tooltip
  tooltip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  tooltipText: { fontSize: 14, fontWeight: "700" },
});
