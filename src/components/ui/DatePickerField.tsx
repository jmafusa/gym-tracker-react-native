import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  ViewStyle,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useTheme } from "../../context/ThemeContext";

interface Props {
  date: Date;
  onChange: (date: Date) => void;
  style?: ViewStyle;
}

function formatFecha(d: Date): string {
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const anio = d.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

function dateToInput(d: Date): string {
  return d.toISOString().split("T")[0];
}

function WebDatePicker({ date, onChange, style }: Props) {
  const { colors } = useTheme();
  const display = formatFecha(date);

  const handlePress = () => {
    const input = document.createElement("input");
    input.type = "date";
    input.value = dateToInput(date);

    input.addEventListener("change", () => {
      if (input.value) onChange(new Date(input.value + "T00:00:00"));
      setTimeout(() => {
        if (input.parentNode) document.body.removeChild(input);
      }, 100);
    });

    input.style.position = "fixed";
    input.style.opacity = "0";
    input.style.pointerEvents = "none";
    document.body.appendChild(input);

    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.click();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        styles.btn,
        {
          backgroundColor: colors.inputBg,
          borderColor: colors.border,
        },
        style,
      ]}
      activeOpacity={0.7}
    >
      <Text style={[styles.btnText, { color: colors.text }]}>
        {display}
      </Text>
    </TouchableOpacity>
  );
}

function NativeDatePicker({ date, onChange, style }: Props) {
  const { colors } = useTheme();
  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState(date);

  const handleChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") {
      setShow(false);
      if (selected) onChange(selected);
      return;
    }
    if (selected) setTempDate(selected);
  };

  if (Platform.OS === "ios" && show) {
    return (
      <View
        style={[
          styles.iosPicker,
          { backgroundColor: colors.inputBg, borderColor: colors.border },
        ]}
      >
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="spinner"
          onChange={handleChange}
          locale="es-ES"
        />
        <View style={styles.iosActions}>
          <TouchableOpacity onPress={() => setShow(false)} activeOpacity={0.7}>
            <Text style={[styles.iosBtn, { color: colors.textSecondary }]}>
              Cancelar
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onChange(tempDate);
              setShow(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={[styles.iosBtn, { color: colors.accent }]}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <>
      <TouchableOpacity
        onPress={() => {
          setTempDate(date);
          setShow(true);
        }}
        style={[
          styles.btn,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
          },
          style,
        ]}
        activeOpacity={0.7}
      >
        <Text style={[styles.btnText, { color: colors.text }]}>
          {formatFecha(date)}
        </Text>
      </TouchableOpacity>

      {show && Platform.OS === "android" && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={handleChange}
          locale="es-ES"
        />
      )}
    </>
  );
}

export default function DatePickerField(props: Props) {
  if (Platform.OS === "web") {
    return <WebDatePicker {...props} />;
  }
  return <NativeDatePicker {...props} />;
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  btnText: { fontSize: 15, fontWeight: "600" },
  iosPicker: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  iosActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  iosBtn: { fontSize: 16, fontWeight: "600" },
});
