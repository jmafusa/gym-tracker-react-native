import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ArrowLeft,
  Scale,
  Activity,
  Heart,
  Brain,
  BicepsFlexed,
  Flame,
  HeartPulse,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import {
  getAllMediciones,
  deleteMedicion,
  MedicionCorporal,
} from "../database/database";
import { ProfileStackParamList } from "../navigation/ProfileNavigator";

const ITEMS_PER_PAGE = 10;

export default function BodyHistoryScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();

  const [mediciones, setMediciones] = useState<MedicionCorporal[]>([]);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    const lista = await getAllMediciones();
    setMediciones(lista);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadData);
    return unsubscribe;
  }, [navigation, loadData]);

  const paginated = mediciones.slice(0, page * ITEMS_PER_PAGE);

  const handleDelete = async (id: number) => {
    await deleteMedicion(id);
    const lista = await getAllMediciones();
    setMediciones(lista);
  };

  const renderItem = ({ item }: { item: MedicionCorporal }) => {
    const isExpanded = expandedId === item.id;
    return (
      <TouchableOpacity
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        activeOpacity={0.7}
        style={[styles.histCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.histHeader}>
          <View>
            <Text style={[styles.histFecha, { color: colors.textSecondary }]}>{item.fecha}</Text>
            <Text style={[styles.histPeso, { color: colors.text }]}>{item.peso ?? "—"} kg</Text>
          </View>
          <View style={styles.histActions}>
            <TouchableOpacity onPress={() => handleDelete(item.id)} activeOpacity={0.7} style={styles.deleteBtn}>
              <Trash2 size={16} color={colors.error} />
            </TouchableOpacity>
            {isExpanded ? (
              <ChevronUp size={18} color={colors.textSecondary} />
            ) : (
              <ChevronDown size={18} color={colors.textSecondary} />
            )}
          </View>
        </View>

        {isExpanded && (
          <View style={[styles.expandedContent, { borderTopColor: colors.border }]}>
            <MetricRow icon={<Scale size={16} color={colors.accent} />} label="Peso" value={item.peso ? `${item.peso} kg` : "—"} colors={colors} />
            <MetricRow icon={<Brain size={16} color={colors.accent} />} label="BMI" value={item.bmi ? String(item.bmi) : "—"} colors={colors} />
            <MetricRow icon={<Flame size={16} color={colors.accent} />} label="BMR" value={item.rm_kcal ? `${item.rm_kcal} kcal` : "—"} colors={colors} />
            <MetricRow icon={<Heart size={16} color={colors.accent} />} label="Grasa corporal" value={item.grasa_corporal ? `${item.grasa_corporal}%` : "—"} colors={colors} />
            <MetricRow icon={<BicepsFlexed size={16} color={colors.accent} />} label="Masa muscular" value={item.masa_muscular ? `${item.masa_muscular}%` : "—"} colors={colors} />
            <MetricRow icon={<Activity size={16} color={colors.accent} />} label="Grasa visceral" value={item.grasa_visceral ? String(item.grasa_visceral) : "—"} colors={colors} />
            <MetricRow icon={<HeartPulse size={16} color={colors.accent} />} label="Body Age" value={item.body_age ? String(item.body_age) : "—"} colors={colors} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.titulo, { color: colors.text }]}>Historial</Text>
        <TouchableOpacity onPress={() => navigation.navigate("BodyCharts")} activeOpacity={0.7}>
          <Text style={[styles.histBtn, { color: colors.accent }]}>Gráficos</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={paginated}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onEndReached={() => {
          if (paginated.length < mediciones.length) {
            setPage((p) => p + 1);
          }
        }}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Aún no hay mediciones registradas
          </Text>
        }
        ListFooterComponent={
          paginated.length < mediciones.length ? (
            <Text style={[styles.loadingMore, { color: colors.textSecondary }]}>
              Desliza para cargar más...
            </Text>
          ) : null
        }
      />

    </View>
  );
}

function MetricRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View style={metricStyles.row}>
      {icon}
      <Text style={[metricStyles.label, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[metricStyles.value, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const metricStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
  },
  label: { flex: 1, fontSize: 14 },
  value: { fontSize: 14, fontWeight: "600" },
});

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
  list: { padding: 16, paddingBottom: 100 },
  histCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  histHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  histFecha: { fontSize: 12 },
  histPeso: { fontSize: 18, fontWeight: "700", marginTop: 2 },
  histActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  deleteBtn: { padding: 4 },
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  emptyText: { textAlign: "center", paddingVertical: 40, fontSize: 14 },
  loadingMore: { textAlign: "center", paddingVertical: 16, fontSize: 13 },
});
