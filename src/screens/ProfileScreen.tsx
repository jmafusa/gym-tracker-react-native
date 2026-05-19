import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  User,
  BicepsFlexed,
  Dumbbell,
  Weight,
  CalendarDays,
  LogOut,
  Scale,
  Activity,
  Heart,
  Brain,
  Flame,
  ChevronRight,
  HeartPulse,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import {
  getPref,
  setPref,
  getTotalWorkouts,
  getTotalVolumen,
  getFirstWorkoutDate,
  getLatestMedicion,
  MedicionCorporal,
} from "../database/database";
import ConfirmBottomSheet from "../components/ui/ConfirmBottomSheet";
import { ProfileStackParamList } from "../navigation/ProfileNavigator";
import { useAppContext } from "../context/AppContext";

export default function ProfileScreen() {
  const { colors, userName, setUserName } = useTheme();
  const { setHideFabTemporarily } = useAppContext();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();

  const [showConfirm, setShowConfirm] = useState(false);
  const [ultimaMedicion, setUltimaMedicion] = useState<MedicionCorporal | null>(
    null,
  );
  const [stats, setStats] = useState({
    workouts: 0,
    volumen: 0,
    memberSince: null as string | null,
  });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [ult, workouts, volumen, firstDate] = await Promise.all([
      getLatestMedicion(),
      getTotalWorkouts(),
      getTotalVolumen(),
      getFirstWorkoutDate(),
    ]);
    setUltimaMedicion(ult);
    setStats({ workouts, volumen, memberSince: firstDate });
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setHideFabTemporarily(showConfirm);
  }, [showConfirm, setHideFabTemporarily]);

  useEffect(() => {
    return () => {
      setHideFabTemporarily(false);
    };
  }, [setHideFabTemporarily]);

  const handleOlvidar = useCallback(async () => {
    await setPref("userName", "");
    await setPref("userBirthday", "");
    await setPref("altura", "");
    await setPref("sexo", "");
    await setPref("onboardingCompleted", "false");
    setUserName("");
  }, [setUserName]);

  const formatDate = (iso: string) => {
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  const initials = userName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          onPress={() => navigation.navigate("ProfileEdit")}
          style={styles.avatarSection}
          activeOpacity={0.7}
        >
          <View
            style={[styles.avatar, { backgroundColor: colors.accentGlass }]}
          >
            <Text style={[styles.avatarText, { color: colors.accent }]}>
              {initials || "?"}
            </Text>
          </View>
          <Text style={[styles.nameText, { color: colors.text }]}>
            {userName || "Sin nombre"}
          </Text>
        </TouchableOpacity>

        {/* Latest Body Metrics */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.cardTitleRow}>
            <Weight size={18} color={colors.textSecondary} />
            <Text
              style={[
                styles.sectionCardLabel,
                {
                  color: colors.textSecondary,
                  marginBottom: 0,
                  lineHeight: 18,
                },
              ]}
            >
              Últimas mediciones
            </Text>
          </View>

          {ultimaMedicion ? (
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Scale size={16} color={colors.accent} />
                <Text style={[styles.metricValue, { color: colors.text }]}>
                  {ultimaMedicion.peso ?? "—"}
                </Text>
                <Text
                  style={[styles.metricUnit, { color: colors.textSecondary }]}
                >
                  kg
                </Text>
              </View>
              {ultimaMedicion.bmi && (
                <View style={styles.metricItem}>
                  <Brain size={16} color={colors.accent} />
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {ultimaMedicion.bmi}
                  </Text>
                  <Text
                    style={[styles.metricUnit, { color: colors.textSecondary }]}
                  >
                    BMI
                  </Text>
                </View>
              )}
              {ultimaMedicion.rm_kcal && (
                <View style={styles.metricItem}>
                  <Flame size={16} color={colors.accent} />
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {ultimaMedicion.rm_kcal}
                  </Text>
                  <Text
                    style={[styles.metricUnit, { color: colors.textSecondary }]}
                  >
                    BMR
                  </Text>
                </View>
              )}
              {ultimaMedicion.grasa_corporal && (
                <View style={styles.metricItem}>
                  <Heart size={16} color={colors.accent} />
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {ultimaMedicion.grasa_corporal}%
                  </Text>
                  <Text
                    style={[styles.metricUnit, { color: colors.textSecondary }]}
                  >
                    Grasa
                  </Text>
                </View>
              )}
              {ultimaMedicion.masa_muscular && (
                <View style={styles.metricItem}>
                  <BicepsFlexed size={16} color={colors.accent} />
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {ultimaMedicion.masa_muscular}%
                  </Text>
                  <Text
                    style={[styles.metricUnit, { color: colors.textSecondary }]}
                  >
                    Músculo
                  </Text>
                </View>
              )}
              {ultimaMedicion.grasa_visceral && (
                <View style={styles.metricItem}>
                  <Activity size={16} color={colors.accent} />
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {ultimaMedicion.grasa_visceral}
                  </Text>
                  <Text
                    style={[styles.metricUnit, { color: colors.textSecondary }]}
                  >
                    G. Visceral
                  </Text>
                </View>
              )}
              {ultimaMedicion.body_age && (
                <View style={styles.metricItem}>
                  <HeartPulse size={16} color={colors.accent} />
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {ultimaMedicion.body_age}
                  </Text>
                  <Text
                    style={[styles.metricUnit, { color: colors.textSecondary }]}
                  >
                    Body Age
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 14,
                textAlign: "center",
                paddingVertical: 12,
              }}
            >
              Aún no hay mediciones
            </Text>
          )}

          <TouchableOpacity
            onPress={() => navigation.navigate("BodyCharts")}
            style={[styles.metricsBtn, { borderColor: colors.border }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.metricsBtnText, { color: colors.accent }]}>
              Ir a mediciones corporales
            </Text>
            <ChevronRight size={18} color={colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Workout Stats */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            style={[styles.sectionCardLabel, { color: colors.textSecondary }]}
          >
            Estadísticas de entrenamiento
          </Text>
          <View style={styles.statRow}>
            <View
              style={[styles.statIcon, { backgroundColor: colors.accentGlass }]}
            >
              <Dumbbell size={20} color={colors.accent} />
            </View>
            <View style={styles.statInfo}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {loading ? "—" : stats.workouts}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Entrenamientos
              </Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statRow}>
            <View
              style={[styles.statIcon, { backgroundColor: colors.accentGlass }]}
            >
              <Weight size={20} color={colors.accent} />
            </View>
            <View style={styles.statInfo}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {loading ? "—" : Math.round(stats.volumen).toLocaleString()}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                kg volumen total
              </Text>
            </View>
          </View>
          {stats.memberSince && (
            <>
              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />
              <View style={styles.statRow}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: colors.accentGlass },
                  ]}
                >
                  <CalendarDays size={20} color={colors.accent} />
                </View>
                <View style={styles.statInfo}>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {formatDate(stats.memberSince)}
                  </Text>
                  <Text
                    style={[styles.statLabel, { color: colors.textSecondary }]}
                  >
                    Miembro desde
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setShowConfirm(true)}
          style={[
            styles.dangerBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          activeOpacity={0.7}
        >
          <LogOut size={18} color={colors.error} />
          <Text style={[styles.dangerText, { color: colors.error }]}>
            Olvidar mis datos
          </Text>
        </TouchableOpacity>

        <Text style={[styles.version, { color: colors.textSecondary }]}>
          Gym Tracker v1.0.0
        </Text>
      </ScrollView>

      <ConfirmBottomSheet
        visible={showConfirm}
        titulo="Olvidar mis datos"
        mensaje="Se borrará tu nombre y preferencias. Los entrenamientos y mediciones guardados no se eliminarán. La pantalla de bienvenida aparecerá la próxima vez que inicies la aplicación."
        confirmText="Olvidar"
        cancelText="Cancelar"
        destructive
        onConfirm={() => {
          setShowConfirm(false);
          handleOlvidar();
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 100 },
  avatarSection: { alignItems: "center", marginBottom: 20, marginTop: 16 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 28, fontWeight: "700" },
  nameText: { fontSize: 20, fontWeight: "700", marginTop: 10 },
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
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionCardLabel: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 10 },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  metricItem: {
    width: "30%",
    alignItems: "center",
    paddingVertical: 8,
    gap: 2,
  },
  metricValue: { fontSize: 18, fontWeight: "700" },
  metricUnit: { fontSize: 11 },
  metricsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  metricsBtnText: { fontSize: 14, fontWeight: "600" },
  statRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statInfo: { flex: 1 },
  statValue: { fontSize: 20, fontWeight: "700" },
  statLabel: { fontSize: 13, marginTop: 2 },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  dangerText: { fontSize: 15, fontWeight: "600" },
  version: { textAlign: "center", fontSize: 12, marginBottom: 16 },
});
