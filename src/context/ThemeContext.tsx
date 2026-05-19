import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { useColorScheme } from "react-native";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceGlass: string;
  surfaceGlassBorder: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentLight: string;
  accentGlass: string;
  border: string;
  borderSubtle: string;
  error: string;
  success: string;
  cardShadow: string;
  blurTint: "dark" | "light" | "default";
  tabBar: string;
  inputBg: string;
}

const light: ThemeColors = {
  background: "#f5f5f4",
  surface: "rgba(255,255,255,0.75)",
  surfaceGlass: "rgba(255,255,255,0.6)",
  surfaceGlassBorder: "rgba(255,255,255,0.4)",
  text: "#1c1917",
  textSecondary: "#78716c",
  accent: "#65a30d",
  accentLight: "#84cc16",
  accentGlass: "rgba(101,163,13,0.12)",
  border: "rgba(0,0,0,0.08)",
  borderSubtle: "rgba(0,0,0,0.04)",
  error: "#ef4444",
  success: "#65a30d",
  cardShadow: "rgba(0,0,0,0.06)",
  blurTint: "light",
  tabBar: "rgba(255,255,255,0.85)",
  inputBg: "rgba(0,0,0,0.04)",
};

const dark: ThemeColors = {
  background: "#0a0a0b",
  surface: "rgba(24,24,27,0.8)",
  surfaceGlass: "rgba(24,24,27,0.6)",
  surfaceGlassBorder: "rgba(255,255,255,0.08)",
  text: "#fafafa",
  textSecondary: "#a1a1aa",
  accent: "#a3e635",
  accentLight: "#84cc16",
  accentGlass: "rgba(163,230,53,0.1)",
  border: "rgba(255,255,255,0.08)",
  borderSubtle: "rgba(255,255,255,0.04)",
  error: "#f87171",
  success: "#a3e635",
  cardShadow: "rgba(0,0,0,0.3)",
  blurTint: "dark",
  tabBar: "rgba(10,10,11,0.9)",
  inputBg: "rgba(255,255,255,0.06)",
};

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: "system" | "light" | "dark") => void;
  themeMode: "system" | "light" | "dark";
  userName: string;
  setUserName: (name: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<"system" | "light" | "dark">(
    "system",
  );
  const [userName, setUserName] = useState("");

  const isDark =
    themeMode === "system" ? systemScheme === "dark" : themeMode === "dark";

  const colors = isDark ? dark : light;

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      if (prev === "system") return isDark ? "light" : "dark";
      return prev === "dark" ? "light" : "dark";
    });
  }, [isDark]);

  return (
    <ThemeContext.Provider
      value={{
        colors,
        isDark,
        toggleTheme,
        setThemeMode,
        themeMode,
        userName,
        setUserName,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
