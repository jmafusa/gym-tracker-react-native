import React from "react";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { useTheme } from "../../context/ThemeContext";
import { VolumeDataPoint } from "../../types";

interface Props {
  data: VolumeDataPoint[];
}

export default function VolumeChart({ data }: Props) {
  const { colors } = useTheme();

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No hay datos de entrenamiento aún
        </Text>
      </View>
    );
  }

  const chartData = data.map((d) => ({
    value: d.volumen,
    label: d.fecha.slice(5),
    dataPointText: String(Math.round(d.volumen)),
  }));

  const screenWidth = Dimensions.get("window").width;
  const maxVol = Math.max(...data.map((d) => d.volumen));

  return (
    <View style={styles.wrapper}>
      <LineChart
        data={chartData}
        color={colors.accent}
        thickness={2}
        dataPointsColor={colors.accent}
        dataPointsRadius={4}
        textColor={colors.textSecondary}
        textFontSize={10}
        xAxisColor={colors.border}
        yAxisColor={colors.border}
        yAxisTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
        xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
        noOfSections={4}
        maxValue={maxVol * 1.2}
        width={screenWidth - 96}
        height={200}
        showVerticalLines
        verticalLinesColor={colors.borderSubtle}
        rulesColor={colors.borderSubtle}
        backgroundColor="transparent"
        xAxisLength={screenWidth - 96}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 8 },
  empty: { alignItems: "center", paddingVertical: 32 },
  emptyText: { fontSize: 14 },
});
