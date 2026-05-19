import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Plus } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

export interface FabAction {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  color?: string;
}

interface FABProps {
  icon?: React.ReactNode;
  onPress?: () => void;
  actions?: FabAction[];
  color?: string;
  iconColor?: string;
  size?: number;
  bottom?: number;
  right?: number;
  visible?: boolean;
}

export default function FAB({
  icon,
  onPress,
  actions,
  color: customColor,
  iconColor: customIconColor,
  size = 56,
  bottom = 32,
  right = 24,
  visible = true,
}: FABProps) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const visibilityAnim = useRef(new Animated.Value(visible ? 1 : 0)).current;

  const bgColor = customColor || colors.accent;
  const iColor = customIconColor || "#fff";

  const isSpeedDial = !!actions && actions.length > 0;

  useEffect(() => {
    Animated.timing(visibilityAnim, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [visible, visibilityAnim]);

  const toggle = () => {
    if (!isSpeedDial) {
      onPress?.();
      return;
    }

    const toValue = open ? 0 : 1;
    Animated.parallel([
      Animated.spring(rotateAnim, {
        toValue,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }),
      Animated.timing(fadeAnim, {
        toValue,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
    setOpen(!open);
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  const closeFab = () => {
    Animated.parallel([
      Animated.spring(rotateAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
    setOpen(false);
  };

  const handleAction = (action: FabAction) => {
    closeFab();
    action.onPress();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom,
          right,
          opacity: visibilityAnim,
          transform: [
            {
              translateY: visibilityAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [14, 0],
              }),
            },
            {
              scale: visibilityAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.96, 1],
              }),
            },
          ],
        },
      ]}
      pointerEvents={visible ? "box-none" : "none"}
    >
      {/* Backdrop */}
      {isSpeedDial && open && (
        <TouchableOpacity
          style={[styles.backdrop, { right: -right, bottom: -bottom }]}
          activeOpacity={1}
          onPress={closeFab}
        />
      )}

      {/* Speed dial actions */}
      {isSpeedDial &&
        actions.map((action, index) => {
          const actionSize = size;
          const offset =
            size * 0.5 + actionSize * 0.5 + 12 + index * (actionSize + 10);
          return (
            <Animated.View
              key={index}
              style={[
                styles.actionItem,
                {
                  bottom: offset,
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                },
              ]}
              pointerEvents={open ? "auto" : "none"}
            >
              <TouchableOpacity
                onPress={() => handleAction(action)}
                activeOpacity={0.8}
                style={[
                  styles.actionBtn,
                  {
                    width: actionSize,
                    height: actionSize,
                    borderRadius: actionSize / 2,
                    backgroundColor: action.color || colors.surface,
                  },
                ]}
              >
                {action.icon}
              </TouchableOpacity>
              {open && (
                <View
                  style={[
                    styles.actionLabel,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.actionLabelText, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {action.label}
                  </Text>
                </View>
              )}
            </Animated.View>
          );
        })}

      {/* Main button */}
      <TouchableOpacity
        onPress={toggle}
        style={[
          styles.fab,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bgColor,
            shadowColor: "#000",
          },
        ]}
        activeOpacity={0.8}
      >
        {isSpeedDial ? (
          <Animated.View style={{ transform: [{ rotate }] }}>
            {icon || <Plus size={size * 0.42} color={iColor} />}
          </Animated.View>
        ) : (
          icon || <Plus size={size * 0.42} color={iColor} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    alignItems: "flex-end",
    zIndex: 100,
  },
  backdrop: {
    position: "absolute",
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: "transparent",
  },
  fab: {
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  actionItem: {
    position: "absolute",
    right: 0,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  actionBtn: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  actionLabel: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: 140,
  },
  actionLabelText: { fontSize: 13, fontWeight: "600" },
});
