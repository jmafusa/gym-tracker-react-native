import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import VolumeChart from "../components/ui/VolumeChart";
import { getVolumeHistory } from "../database/database";
import { VolumeDataPoint } from "../types";

export default function HistoryScreen() {
  const { colors } = useTheme();
  const [data, setData] = useState<VolumeDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const loadData = useCallback(async () => {
    setLoading(true);
    const history = await getVolumeHistory();
    setData(history);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused, loadData]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Cargando...
          </Text>
        ) : (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>
              Volumen Total
            </Text>
            <VolumeChart data={data} />
            {data.length > 0 && (
              <View style={[styles.list, { borderTopColor: colors.border }]}>
                {data.map((d) => (
                  <View key={d.fecha} style={styles.listRow}>
                    <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                      {d.fecha}
                    </Text>
                    <Text style={{ color: colors.text, fontWeight: "700", fontSize: 14 }}>
                      {Math.round(d.volumen).toLocaleString()} kg
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  loadingText: { textAlign: "center", marginTop: 32 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  cardTitle: { fontSize: 14, fontWeight: "500", marginBottom: 16 },
  list: { borderTopWidth: 1, paddingTop: 16, marginTop: 16 },
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
});
