import React, { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  createNavigationContainerRef,
  NavigationState,
  PartialState,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  Dumbbell,
  ChartNoAxesCombined,
  User,
  Scale,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { useAppContext } from "../context/AppContext";
import ActiveTrainingScreen from "../screens/ActiveTrainingScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ProfileNavigator, { ProfileStackParamList } from "./ProfileNavigator";
import FAB from "../components/ui/FAB";

type RootTabParamList = {
  ActiveTraining: undefined;
  History: undefined;
  Profile: { screen?: keyof ProfileStackParamList; params?: any } | undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const navigationRef = createNavigationContainerRef<RootTabParamList>();

function getDeepestActiveRoute(
  state?: NavigationState | PartialState<NavigationState>,
): { name: string; params?: any } {
  const route = state?.routes?.[state?.index ?? 0];
  if (!route) return { name: "" };
  if (route.state) {
    return getDeepestActiveRoute(
      route.state as NavigationState | PartialState<NavigationState>,
    );
  }
  return { name: route.name, params: route.params };
}

function AppShell({
  hideFab,
  activeRouteName,
  activeRouteParams,
}: {
  hideFab?: boolean;
  activeRouteName: string;
  activeRouteParams?: any;
}) {
  const { colors } = useTheme();
  const { hideFabTemporarily } = useAppContext();
  const insets = useSafeAreaInsets();

  const routesWithHeader = new Set([
    "ProfileEdit",
    "BodyCharts",
    "BodyHistory",
    "BodyNewMeasurement",
  ]);
  const routeWantsFabHidden = Boolean(activeRouteParams?.fabHidden);
  const shouldHideFab =
    Boolean(hideFab) ||
    hideFabTemporarily ||
    routesWithHeader.has(activeRouteName) ||
    routeWantsFabHidden;

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 56 + insets.bottom,
            paddingBottom: insets.bottom,
            paddingTop: 6,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tab.Screen
          name="ActiveTraining"
          component={ActiveTrainingScreen}
          options={{
            tabBarLabel: "Entrenamiento",
            tabBarIcon: ({ focused }: { focused: boolean }) => (
              <Dumbbell
                size={22}
                color={focused ? colors.accent : colors.textSecondary}
                strokeWidth={focused ? 2.5 : 2}
              />
            ),
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarLabel: "Historial",
            tabBarIcon: ({ focused }: { focused: boolean }) => (
              <ChartNoAxesCombined
                size={22}
                color={focused ? colors.accent : colors.textSecondary}
                strokeWidth={focused ? 2.5 : 2}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileNavigator}
          listeners={{
            tabPress: () => {
              if (!navigationRef.isReady()) return;
              navigationRef.navigate("Profile", { screen: "ProfileHome" });
            },
          }}
          options={{
            tabBarLabel: "Perfil",
            unmountOnBlur: true,
            tabBarIcon: ({ focused }: { focused: boolean }) => (
              <User
                size={22}
                color={focused ? colors.accent : colors.textSecondary}
                strokeWidth={focused ? 2.5 : 2}
              />
            ),
          }}
        />
      </Tab.Navigator>

      <FAB
        visible={!shouldHideFab}
        bottom={56 + insets.bottom + 16}
        actions={[
          {
            icon: <Scale size={24} color="#fff" />,
            label: "Nueva medición",
            onPress: () => {
              if (!navigationRef.isReady()) return;
              navigationRef.navigate("Profile", {
                screen: "BodyNewMeasurement",
              });
            },
          },
        ]}
      />
    </View>
  );
}

export default function AppNavigator({ hideFab }: { hideFab?: boolean }) {
  const { colors, isDark } = useTheme();
  const [activeRouteName, setActiveRouteName] =
    useState<string>("ActiveTraining");
  const [activeRouteParams, setActiveRouteParams] = useState<any>(undefined);

  const syncActiveRoute = useCallback(
    (state?: NavigationState | PartialState<NavigationState>) => {
      const active = getDeepestActiveRoute(state);
      setActiveRouteName(active?.name || "ActiveTraining");
      setActiveRouteParams(active?.params);
    },
    [],
  );

  const NavTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: isDark,
      colors: {
        ...DefaultTheme.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.tabBar,
        text: colors.text,
        border: colors.border,
        notification: colors.accent,
      },
    }),
    [colors, isDark],
  );

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={NavTheme}
      onReady={() => {
        if (!navigationRef.isReady()) return;
        syncActiveRoute(navigationRef.getRootState());
      }}
      onStateChange={(
        state: NavigationState | PartialState<NavigationState> | undefined,
      ) => {
        syncActiveRoute(state);
      }}
    >
      <AppShell
        hideFab={hideFab}
        activeRouteName={activeRouteName}
        activeRouteParams={activeRouteParams}
      />
    </NavigationContainer>
  );
}
