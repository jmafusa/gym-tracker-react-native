import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Dimensions,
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
  X,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import AppBottomSheet from "./AppBottomSheet";
import ConfirmBottomSheet from "./ConfirmBottomSheet";

interface Props {
  visible: boolean;
  onSave: (data: {
    nombre: string;
    birthday: string;
    altura: string;
    sexo: string;
  }) => void;
  onLater: () => void;
  onDismiss: () => void;
}

const MIN_ALTURA = 50;
const MAX_ALTURA = 300;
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
  }, [selectedValue, data, currentIndex]);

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

function clampAltura(v: string): string {
  const n = parseFloat(v);
  if (isNaN(n) || n < MIN_ALTURA) return "";
  if (n > MAX_ALTURA) return String(MAX_ALTURA);
  return v;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const COL_WIDTH = (SCREEN_WIDTH - 80) / 3;

export default function OnboardingBottomSheet({
  visible,
  onSave,
  onLater,
  onDismiss,
}: Props) {
  const { colors } = useTheme();
  const sheetRef = useRef<BottomSheet>(null);

  const [nombre, setNombre] = useState("");
  const [day, setDay] = useState(1);
  const [month, setMonth] = useState(0);
  const [year, setYear] = useState(2000);
  const [altura, setAltura] = useState("");
  const [sexo, setSexo] = useState("");
  const [step, setStep] = useState(0);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const skipCloseWarningRef = useRef(false);

  const stepOneComplete = nombre.trim().length > 0;
  const snapPoints = useMemo(() => ["76%"], []);

  const maxDays = useMemo(() => daysInMonth(month, year), [month, year]);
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
  const currentYear = new Date().getFullYear();
  const yearsData = useMemo(
    () =>
      Array.from({ length: currentYear - 1949 }, (_, i) => ({
        label: String(1950 + i),
        value: 1950 + i,
      })),
    [currentYear],
  );

  useEffect(() => {
    if (day > maxDays) {
      setDay(maxDays);
    }
  }, [day, maxDays]);

  const hasDraftChanges = useMemo(
    () =>
      nombre.trim().length > 0 ||
      sexo.length > 0 ||
      altura.trim().length > 0 ||
      step > 0,
    [nombre, sexo, altura, step],
  );

  const handleSave = useCallback(() => {
    if (!nombre.trim()) return;

    const dia = String(day).padStart(2, "0");
    const mes = String(month + 1).padStart(2, "0");
    const anio = year;

    onSave({
      nombre: nombre.trim(),
      birthday: `${dia}/${mes}/${anio}`,
      altura: clampAltura(altura),
      sexo,
    });
  }, [day, month, year, nombre, altura, sexo, onSave]);

  const handleLater = useCallback(() => {
    skipCloseWarningRef.current = true;
    onLater();
  }, [onLater]);

  const handleContinueEditing = useCallback(() => {
    setShowDiscardConfirm(false);
    requestAnimationFrame(() => {
      sheetRef.current?.expand();
    });
  }, []);

  const handleConfirmDiscard = useCallback(() => {
    setShowDiscardConfirm(false);
    skipCloseWarningRef.current = true;
    onLater();
  }, [onLater]);

  const handleSheetClose = useCallback(() => {
    if (skipCloseWarningRef.current) {
      skipCloseWarningRef.current = false;
      return;
    }

    if (!hasDraftChanges) {
      onDismiss();
      return;
    }

    setShowDiscardConfirm(true);
  }, [hasDraftChanges, onDismiss]);

  const handlePrimaryAction = useCallback(() => {
    if (step === 0) {
      if (!stepOneComplete) return;
      setStep(1);
      return;
    }
    handleSave();
  }, [step, stepOneComplete, handleSave]);

  if (!visible) return null;

  return (
    <>
      <AppBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={snapPoints}
        enableContentPanningGesture
        enablePanDownToClose
        enableHandlePanningGesture
        onClose={handleSheetClose}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        androidKeyboardInputMode="adjustPan"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.iconRow, { backgroundColor: colors.accentGlass }]}>
          <User size={32} color={colors.accent} />
        </View>

        <Text style={[styles.stepLabel, { color: colors.textSecondary }]}>
          Paso {step + 1} de 2
        </Text>
        <Text style={[styles.titulo, { color: colors.text }]}>
          Configura tu perfil
        </Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>
          Asi personalizaremos tu experiencia de entrenamiento
        </Text>

        {step === 0 && (
          <>
            <View style={{ width: "100%", gap: 4 }}>
              <Text
                style={[styles.inputLabel, { color: colors.textSecondary }]}
              >
                Nombre
              </Text>
              <View
                style={[
                  styles.fieldRow,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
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
            </View>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Sexo
            </Text>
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
                      color:
                        sexo === "masculino" ? "#000" : colors.textSecondary,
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
                      color:
                        sexo === "femenino" ? "#000" : colors.textSecondary,
                    },
                  ]}
                >
                  Femenino
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 1 && (
          <>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Cumpleaños
            </Text>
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

            <View style={{ width: "100%", gap: 4 }}>
              <Text
                style={[styles.inputLabel, { color: colors.textSecondary }]}
              >
                Altura
              </Text>
              <View
                style={[
                  styles.fieldRow,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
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
            </View>
          </>
        )}

        <View style={styles.actionsRow}>
          {step > 0 && (
            <TouchableOpacity
              onPress={() => setStep((s) => Math.max(0, s - 1))}
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.secondaryBtnText,
                  { color: colors.textSecondary },
                ]}
              >
                Atras
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.boton,
              {
                backgroundColor:
                  step === 0 && !stepOneComplete
                    ? colors.border
                    : colors.accent,
              },
            ]}
            onPress={handlePrimaryAction}
            disabled={step === 0 && !stepOneComplete}
            activeOpacity={0.7}
          >
            <ArrowRight
              size={20}
              color={
                step === 0 && !stepOneComplete ? colors.textSecondary : "#000"
              }
            />
            <Text
              style={[
                styles.botonText,
                {
                  color:
                    step === 0 && !stepOneComplete
                      ? colors.textSecondary
                      : "#000",
                },
              ]}
            >
              {step < 1 ? "Siguiente" : "Comenzar"}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleLater}
          style={styles.laterBtn}
          activeOpacity={0.7}
        >
          <X size={16} color={colors.textSecondary} />
          <Text style={[styles.laterText, { color: colors.textSecondary }]}>
            Configurar despues
          </Text>
        </TouchableOpacity>
      </AppBottomSheet>

      <ConfirmBottomSheet
        visible={showDiscardConfirm}
        titulo="Salir sin guardar"
        mensaje="Los cambios no se van a guardar. Puedes configurarlo despues."
        confirmText="Configurar despues"
        cancelText="Seguir configurando"
        destructive
        onConfirm={handleConfirmDiscard}
        onCancel={handleContinueEditing}
      />
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 12,
    alignItems: "center",
  },
  iconRow: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  desc: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    alignSelf: "flex-start",
    marginBottom: 6,
    marginTop: 8,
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
    width: "100%",
    marginBottom: 6,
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
  actionsRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { fontSize: 14, fontWeight: "600" },
  boton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  botonText: { fontSize: 16, fontWeight: "700" },
  laterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
  },
  laterText: { fontSize: 14, fontWeight: "500" },
});
