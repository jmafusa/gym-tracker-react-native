import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import {
  ArrowLeft,
  User,
  Cake,
  Heart,
  Ruler,
  VenusAndMars,
  ChevronRight,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { getPref, setPref } from "../database/database";
import FieldBottomSheet from "../components/ui/FieldBottomSheet";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ProfileStackParamList } from "../navigation/ProfileNavigator";
import { useAppContext } from "../context/AppContext";

function calcularEdad(birthdayStr: string): number {
  const parts = birthdayStr.split("/");
  if (parts.length !== 3) return 0;
  const bd = new Date(+parts[2], +parts[1] - 1, +parts[0]);
  const hoy = new Date();
  let edad = hoy.getFullYear() - bd.getFullYear();
  const m = hoy.getMonth() - bd.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < bd.getDate())) edad--;
  return edad;
}

export default function ProfileEditScreen() {
  const { colors, userName, setUserName } = useTheme();
  const { setHideFabTemporarily } = useAppContext();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();

  const [editName, setEditName] = useState(userName || "");
  const [birthday, setBirthday] = useState<Date | null>(null);
  const [altura, setAltura] = useState("");
  const [sexo, setSexo] = useState("");
  const [activeField, setActiveField] = useState<
    "name" | "birthday" | "height" | "sexo" | null
  >(null);
  const [birthdayParts, setBirthdayParts] = useState({
    day: 1,
    month: 0,
    year: 2000,
  });

  useEffect(() => {
    (async () => {
      const [bday, h, s] = await Promise.all([
        getPref("userBirthday"),
        getPref("altura"),
        getPref("sexo"),
      ]);
      if (bday) {
        const parts = bday.split("/");
        if (parts.length === 3) {
          const d = new Date(+parts[2], +parts[1] - 1, +parts[0]);
          setBirthday(d);
          setBirthdayParts({
            day: d.getDate(),
            month: d.getMonth(),
            year: d.getFullYear(),
          });
        }
      }
      setAltura(h ?? "");
      setSexo(s ?? "");
    })();
  }, []);

  useEffect(() => {
    setHideFabTemporarily(activeField !== null);
  }, [activeField, setHideFabTemporarily]);

  useEffect(() => {
    return () => {
      setHideFabTemporarily(false);
    };
  }, [setHideFabTemporarily]);

  const handleFieldSave = useCallback(
    async (field: string, value: any) => {
      switch (field) {
        case "name": {
          setEditName(value as string);
          setUserName(value as string);
          await setPref("userName", value as string);
          break;
        }
        case "birthday": {
          const { day, month, year } = value as {
            day: number;
            month: number;
            year: number;
          };
          setBirthdayParts({ day, month, year });
          const d = new Date(year, month, day);
          setBirthday(d);
          const dia = String(day).padStart(2, "0");
          const mes = String(month + 1).padStart(2, "0");
          const anio = year;
          await setPref("userBirthday", `${dia}/${mes}/${anio}`);
          break;
        }
        case "height": {
          setAltura(value as string);
          await setPref("altura", value as string);
          break;
        }
        case "sexo": {
          setSexo(value as string);
          await setPref("sexo", value as string);
          break;
        }
      }
    },
    [setUserName],
  );

  const birthStr = birthday
    ? `${String(birthday.getDate()).padStart(2, "0")}/${String(birthday.getMonth() + 1).padStart(2, "0")}/${birthday.getFullYear()}`
    : "";

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          style={styles.backBtn}
        >
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitulo, { color: colors.text }]}>
          Perfil
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.avatarSection}>
            <View
              style={[styles.avatar, { backgroundColor: colors.accentGlass }]}
            >
              <Text style={[styles.avatarText, { color: colors.accent }]}>
                {editName
                  ? editName
                      .split(" ")
                      .map((w: string) => w[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                  : "?"}
              </Text>
            </View>
          </View>

          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Ingresa tu información personal para un análisis más preciso
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {/* Name */}
            <TouchableOpacity
              onPress={() => setActiveField("name")}
              style={styles.fieldRow}
              activeOpacity={0.7}
            >
              <User size={18} color={colors.textSecondary} />
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Nombre
              </Text>
              <View style={styles.fieldValue}>
                <Text
                  style={[styles.fieldText, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {editName || "Sin nombre"}
                </Text>
                <ChevronRight size={18} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            {/* Birthday */}
            <TouchableOpacity
              onPress={() => setActiveField("birthday")}
              style={styles.fieldRow}
              activeOpacity={0.7}
            >
              <Cake size={18} color={colors.textSecondary} />
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Cumpleaños
              </Text>
              <View style={styles.fieldValue}>
                <Text style={[styles.fieldText, { color: colors.text }]}>
                  {birthday ? birthStr : "—"}
                </Text>
                <ChevronRight size={18} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            {/* Age — read-only */}
            <View style={styles.fieldRow}>
              <Heart size={18} color={colors.textSecondary} />
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Edad
              </Text>
              <View style={styles.fieldValue}>
                <Text style={[styles.fieldText, { color: colors.text }]}>
                  {birthday ? `${calcularEdad(birthStr)} años` : "—"}
                </Text>
              </View>
            </View>
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            {/* Height */}
            <TouchableOpacity
              onPress={() => setActiveField("height")}
              style={styles.fieldRow}
              activeOpacity={0.7}
            >
              <Ruler size={18} color={colors.textSecondary} />
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Altura
              </Text>
              <View style={styles.fieldValue}>
                <Text style={[styles.fieldText, { color: colors.text }]}>
                  {altura ? `${altura} cm` : "—"}
                </Text>
                <ChevronRight size={18} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            {/* Sexo */}
            <TouchableOpacity
              onPress={() => setActiveField("sexo")}
              style={styles.fieldRow}
              activeOpacity={0.7}
            >
              <VenusAndMars size={18} color={colors.textSecondary} />
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Sexo
              </Text>
              <View style={styles.fieldValue}>
                <Text style={[styles.fieldText, { color: colors.text }]}>
                  {sexo
                    ? sexo === "masculino"
                      ? "Masculino"
                      : "Femenino"
                    : "—"}
                </Text>
                <ChevronRight size={18} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <FieldBottomSheet
        field={activeField}
        onClose={() => setActiveField(null)}
        onSave={handleFieldSave}
        currentName={editName}
        currentSexo={sexo}
        currentDay={birthdayParts.day}
        currentMonth={birthdayParts.month}
        currentYear={birthdayParts.year}
        currentHeight={altura}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitulo: { fontSize: 20, fontWeight: "700" },
  avatarSection: { alignItems: "center", marginBottom: 16, marginTop: 8 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 28, fontWeight: "700" },
  scroll: { padding: 16, paddingBottom: 48 },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
    textAlign: "left",
  },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
  },
  fieldLabel: { fontSize: 14, fontWeight: "500", width: 90 },
  fieldValue: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
  },
  fieldText: { fontSize: 15, fontWeight: "600" },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 10 },
});
