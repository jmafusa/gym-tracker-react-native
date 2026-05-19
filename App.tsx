import React, {
  Component,
  ErrorInfo,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { AppProvider } from "./src/context/AppContext";
import { useDatabase } from "./src/hooks/useDatabase";
import { getPref, setPref } from "./src/database/database";
import AppNavigator from "./src/navigation/AppNavigator";
import OnboardingBottomSheet from "./src/components/ui/OnboardingBottomSheet";

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Error:", error, info.componentStack);
  }
  render() {
    if (this.state.error) {
      return (
        <View style={styles.center}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorMsg}>{this.state.error.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

function AppBoot() {
  const { colors, userName, setUserName } = useTheme();
  const { ready, error } = useDatabase();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const [storedName, onboardingCompleted] = await Promise.all([
        getPref("userName"),
        getPref("onboardingCompleted"),
      ]);

      if (storedName) {
        setUserName(storedName);
      } else if (onboardingCompleted !== "true") {
        setShowOnboarding(true);
      }

      setBooted(true);
    })();
  }, [ready, setUserName]);

  useEffect(() => {
    if (!ready || !booted || userName) return;

    (async () => {
      const onboardingCompleted = await getPref("onboardingCompleted");
      if (onboardingCompleted !== "true") {
        setShowOnboarding(true);
      }
    })();
  }, [ready, booted, userName]);

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={styles.errorTitle}>Error de Base de Datos</Text>
        <Text style={styles.errorMsg}>{error.message}</Text>
      </View>
    );
  }

  if (!ready || !booted) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={{ color: colors.textSecondary, marginTop: 16 }}>
          Inicializando...
        </Text>
      </View>
    );
  }

  return (
    <>
      <AppNavigator hideFab={showOnboarding} />
      <OnboardingBottomSheet
        visible={showOnboarding}
        onSave={async (data) => {
          setUserName(data.nombre);
          setShowOnboarding(false);

          await setPref("userName", data.nombre);
          await setPref("userBirthday", data.birthday);
          await setPref("sexo", data.sexo);
          await setPref("altura", data.altura);
          await setPref("onboardingCompleted", "true");
        }}
        onLater={async () => {
          setShowOnboarding(false);
          await setPref("onboardingCompleted", "true");
        }}
        onDismiss={() => {
          setShowOnboarding(false);
        }}
      />
    </>
  );
}

function AppContent() {
  const { colors } = useTheme();
  return (
    <GestureHandlerRootView
      style={[styles.root, { backgroundColor: colors.background }]}
    >
      <ErrorBoundary>
        <SafeAreaProvider>
          <AppProvider>
            <StatusBar style="auto" />
            <AppBoot />
          </AppProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  errorTitle: {
    color: "#f87171",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  errorMsg: { color: "#a1a1aa", textAlign: "center" },
});
