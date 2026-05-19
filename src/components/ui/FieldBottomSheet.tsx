import React, {
  useMemo,
  useCallback,
  useRef,
  useState,
  useEffect,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Dimensions,
  Keyboard,
  useWindowDimensions,
} from "react-native";
import BottomSheet, { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { NativeViewGestureHandler } from "react-native-gesture-handler";
import {
  User,
  Mars,
  Venus,
  Ruler,
  Cake,
  ArrowRight,
  VenusAndMars,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { setPref } from "../../database/database";
import AppBottomSheet from "./AppBottomSheet";

export type FieldType = "name" | "birthday" | "height" | "sexo" | null;

interface Props {
  field: FieldType;
  onClose: () => void;
  onSave: (field: string, value: any) => void;
  currentName?: string;
  currentSexo?: string;
  currentDay?: number;
  currentMonth?: number;
  currentYear?: number;
  currentHeight?: string;
}

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 3;
const COLUMN_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const MONTHS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function daysInMonth(month: number, year: number): number {
  return new Date(year, month + 1, 0).getDate();
}

interface WheelPickerProps {
  data: { label: string; value: number }[];
  selectedValue: number;
  onSelect: (value: number) => void;
  colors: any;
}

function WheelPicker({
  data,
  selectedValue,
  onSelect,
  colors,
}: WheelPickerProps) {
  const scrollRef = useRef<ScrollView>(null);
  const initialIndex = data.findIndex((d) => d.value === selectedValue);
  const [currentIndex, setCurrentIndex] = useState(Math.max(0, initialIndex));

  useEffect(() => {
    const idx = data.findIndex((d) => d.value === selectedValue);
    if (idx >= 0) {
      setCurrentIndex(idx);
      scrollRef.current?.scrollTo({ y: idx * ITEM_HEIGHT, animated: false });
    }
  }, []);

  useEffect(() => {
    const idx = data.findIndex((d) => d.value === selectedValue);
    if (idx >= 0 && idx !== currentIndex) {
      setCurrentIndex(idx);
      scrollRef.current?.scrollTo({ y: idx * ITEM_HEIGHT, animated: true });
    }
  }, [selectedValue]);

  const handleMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetY = e.nativeEvent.contentOffset.y;
      const idx = Math.round(offsetY / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(idx, data.length - 1));
      setCurrentIndex(clamped);
      onSelect(data[clamped].value);
    },
    [data, onSelect],
  );

  return (
    <View style={[styles.wheelColumn, { height: COLUMN_HEIGHT }]}>
      <View
        style={[
          styles.wheelIndicator,
          {
            top: COLUMN_HEIGHT / 2 - ITEM_HEIGHT / 2,
            height: ITEM_HEIGHT,
            backgroundColor: colors.accentGlass,
            borderColor: colors.border,
          },
        ]}
        pointerEvents="none"
      />
      <NativeViewGestureHandler disallowInterruption>
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          nestedScrollEnabled
          onMomentumScrollEnd={handleMomentumEnd}
          contentContainerStyle={{
            paddingVertical: COLUMN_HEIGHT / 2 - ITEM_HEIGHT / 2,
          }}
        >
          {data.map((item, i) => {
            const isSelected = i === currentIndex;
            return (
              <View
                key={item.value}
                style={{
                  height: ITEM_HEIGHT,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: isSelected ? 17 : 14,
                    fontWeight: isSelected ? "700" : "400",
                    color: isSelected ? colors.accent : colors.textSecondary,
                    opacity: isSelected ? 1 : 0.5,
                  }}
                >
                  {item.label}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </NativeViewGestureHandler>
    </View>
  );
}

export default function FieldBottomSheet({
  field,
  onClose,
  onSave,
  currentName,
  currentSexo,
  currentDay,
  currentMonth,
  currentYear,
  currentHeight,
}: Props) {
  const { colors } = useTheme();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { height: windowHeight } = useWindowDimensions();

  // Use pixel snap points to avoid extra bottom space per field.
  const snapPoints = useMemo(() => {
    const maxHeight = Math.floor(windowHeight * 0.9);

    switch (field) {
      case "name": {
        return [Math.min(292, maxHeight)];
      }
      case "birthday": {
        return [Math.min(362, maxHeight)];
      }
      case "height":
        return [Math.min(292, maxHeight)];
      case "sexo":
        return [Math.min(292, maxHeight)];
      default:
        return [Math.min(292, maxHeight)];
    }
  }, [field, windowHeight]);

  const [nombre, setNombre] = useState(currentName || "");
  const [sexo, setSexo] = useState(currentSexo || "");
  const [day, setDay] = useState(currentDay || 1);
  const [month, setMonth] = useState(currentMonth || 0);
  const [year, setYear] = useState(currentYear || 2000);
  const [altura, setAltura] = useState(currentHeight || "");

  useEffect(() => {
    if (field) {
      setNombre(currentName || "");
      setSexo(currentSexo || "");
      setDay(currentDay || 1);
      setMonth(currentMonth || 0);
      setYear(currentYear || 2000);
      setAltura(currentHeight || "");
      // Dismiss keyboard before opening birthday picker so it doesn't cover the sheet
      if (field === "birthday") Keyboard.dismiss();
      bottomSheetRef.current?.expand();
    } else {
      bottomSheetRef.current?.close();
    }
  }, [field]);

  const handleSave = useCallback(() => {
    switch (field) {
      case "name": {
        const trimmed = nombre.trim();
        if (!trimmed) return;
        onSave("name", trimmed);
        break;
      }
      case "sexo": {
        if (!sexo) return;
        onSave("sexo", sexo);
        break;
      }
      case "birthday": {
        const maxDays = daysInMonth(month, year);
        const clampedDay = Math.min(day, maxDays);
        onSave("birthday", { day: clampedDay, month, year });
        break;
      }
      case "height": {
        const n = parseFloat(altura);
        if (isNaN(n) || n < 50 || n > 300) return;
        onSave("height", altura);
        break;
      }
    }
    onClose();
  }, [field, nombre, sexo, day, month, year, altura, onSave, onClose]);

  const maxDays = useMemo(
    () => (field === "birthday" ? daysInMonth(month, year) : 31),
    [field, month, year],
  );
  const daysData = useMemo(
    () =>
      Array.from({ length: maxDays }, (_, i) => ({
        label: String(i + 1),
        value: i + 1,
      })),
    [maxDays],
  );
  const monthsData = useMemo(
    () => MONTHS.map((m, i) => ({ label: m, value: i })),
    [],
  );
  const currentYearNum = new Date().getFullYear();
  const yearsData = useMemo(
    () =>
      Array.from({ length: currentYearNum - 1949 }, (_, i) => ({
        label: String(1950 + i),
        value: 1950 + i,
      })),
    [],
  );

  const completado =
    field === "name"
      ? nombre.trim().length > 0
      : field === "sexo"
        ? sexo.length > 0
        : field === "height"
          ? altura.length > 0 &&
            !isNaN(parseFloat(altura)) &&
            parseFloat(altura) >= 50 &&
            parseFloat(altura) <= 300
          : true;

  const title =
    field === "name"
      ? "Nombre"
      : field === "birthday"
        ? "Cumpleaños"
        : field === "height"
          ? "Altura"
          : field === "sexo"
            ? "Sexo"
            : "";

  const icon =
    field === "name" ? (
      <User size={24} color={colors.accent} />
    ) : field === "birthday" ? (
      <Cake size={24} color={colors.accent} />
    ) : field === "height" ? (
      <Ruler size={24} color={colors.accent} />
    ) : field === "sexo" ? (
      <VenusAndMars size={24} color={colors.accent} />
    ) : null;

  return (
    <AppBottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      enableContentPanningGesture
      enablePanDownToClose
      enableHandlePanningGesture
      onClose={onClose}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      androidKeyboardInputMode="adjustPan"
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.headerRow}>
        {icon}
        <Text style={[styles.titulo, { color: colors.text }]}>{title}</Text>
      </View>

      {field === "name" && (
        <View
          style={[
            styles.fieldRow,
            { backgroundColor: colors.inputBg, borderColor: colors.border },
          ]}
        >
          <User size={18} color={colors.textSecondary} />
          <BottomSheetTextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Tu nombre"
            placeholderTextColor={colors.textSecondary}
            style={[styles.fieldInput, { color: colors.text }]}
          />
        </View>
      )}

      {field === "sexo" && (
        <View style={styles.sexoRow}>
          <TouchableOpacity
            onPress={() => setSexo("masculino")}
            style={[
              styles.sexoBtn,
              {
                backgroundColor:
                  sexo === "masculino" ? colors.accent : colors.inputBg,
                borderColor:
                  sexo === "masculino" ? colors.accent : colors.border,
              },
            ]}
            activeOpacity={0.7}
          >
            <Mars
              size={24}
              color={sexo === "masculino" ? "#000" : colors.textSecondary}
            />
            <Text
              style={[
                styles.sexoLabel,
                {
                  color: sexo === "masculino" ? "#000" : colors.textSecondary,
                },
              ]}
            >
              Masculino
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSexo("femenino")}
            style={[
              styles.sexoBtn,
              {
                backgroundColor:
                  sexo === "femenino" ? colors.accent : colors.inputBg,
                borderColor:
                  sexo === "femenino" ? colors.accent : colors.border,
              },
            ]}
            activeOpacity={0.7}
          >
            <Venus
              size={24}
              color={sexo === "femenino" ? "#000" : colors.textSecondary}
            />
            <Text
              style={[
                styles.sexoLabel,
                {
                  color: sexo === "femenino" ? "#000" : colors.textSecondary,
                },
              ]}
            >
              Femenino
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {field === "height" && (
        <View
          style={[
            styles.fieldRow,
            { backgroundColor: colors.inputBg, borderColor: colors.border },
          ]}
        >
          <Ruler size={18} color={colors.textSecondary} />
          <BottomSheetTextInput
            value={altura}
            onChangeText={setAltura}
            keyboardType="numeric"
            placeholder="cm"
            placeholderTextColor={colors.textSecondary}
            style={[styles.fieldInput, { color: colors.text }]}
          />
        </View>
      )}

      {field === "birthday" && (
        <View style={styles.wheelRow}>
          <WheelPicker
            data={daysData}
            selectedValue={day}
            onSelect={setDay}
            colors={colors}
          />
          <WheelPicker
            data={monthsData}
            selectedValue={month}
            onSelect={setMonth}
            colors={colors}
          />
          <WheelPicker
            data={yearsData}
            selectedValue={year}
            onSelect={setYear}
            colors={colors}
          />
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.boton,
          { backgroundColor: completado ? colors.accent : colors.border },
        ]}
        onPress={handleSave}
        disabled={!completado}
        activeOpacity={0.7}
      >
        <ArrowRight
          size={20}
          color={completado ? "#000" : colors.textSecondary}
        />
        <Text
          style={[
            styles.botonText,
            { color: completado ? "#000" : colors.textSecondary },
          ]}
        >
          Guardar
        </Text>
      </TouchableOpacity>
    </AppBottomSheet>
  );
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const COL_WIDTH = (SCREEN_WIDTH - 80) / 3;

const styles = StyleSheet.create({
  scrollContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 16,
    marginBottom: 24,
  },
  titulo: {
    fontSize: 20,
    fontWeight: "700",
  },
  fieldRow: {
    width: "100%",
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fieldInput: {
    flex: 1,
    fontSize: 17,
    fontWeight: "500",
    height: "100%",
    padding: 0,
  },
  sexoRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  sexoBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  sexoLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  wheelRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
  },
  wheelColumn: {
    width: COL_WIDTH,
    overflow: "hidden",
    borderRadius: 12,
  },
  wheelIndicator: {
    position: "absolute",
    left: 0,
    right: 0,
    borderRadius: 8,
    borderWidth: 1,
    zIndex: 10,
  },
  boton: {
    width: "100%",
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
  },
  botonText: { fontSize: 16, fontWeight: "700" },
});
