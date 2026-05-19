import React, {
  createContext,
  useContext,
  useReducer,
  useState,
  ReactNode,
} from "react";
import { WorkoutState, Ejercicio } from "../types";

type Action =
  | { type: "START_WORKOUT"; tipoRutina: string }
  | { type: "ADD_EJERCICIO"; ejercicio: Ejercicio }
  | { type: "REMOVE_EJERCICIO"; ejercicioId: string }
  | { type: "TOGGLE_SERIE"; ejercicioId: string; serieId: string }
  | {
      type: "UPDATE_SERIE";
      ejercicioId: string;
      serieId: string;
      field: "repeticiones" | "peso";
      value: number;
    }
  | { type: "FINISH_WORKOUT" }
  | { type: "CANCEL_WORKOUT" };

const initialState: WorkoutState = {
  tipoRutina: "",
  ejercicios: [],
  fecha: new Date().toISOString().split("T")[0],
  activo: false,
};

function workoutReducer(state: WorkoutState, action: Action): WorkoutState {
  switch (action.type) {
    case "START_WORKOUT":
      return {
        ...initialState,
        tipoRutina: action.tipoRutina,
        activo: true,
        fecha: new Date().toISOString().split("T")[0],
      };

    case "ADD_EJERCICIO":
      return {
        ...state,
        ejercicios: [...state.ejercicios, action.ejercicio],
      };

    case "REMOVE_EJERCICIO":
      return {
        ...state,
        ejercicios: state.ejercicios.filter((e) => e.id !== action.ejercicioId),
      };

    case "TOGGLE_SERIE":
      return {
        ...state,
        ejercicios: state.ejercicios.map((e) =>
          e.id === action.ejercicioId
            ? {
                ...e,
                series: e.series.map((s) =>
                  s.id === action.serieId
                    ? { ...s, completada: !s.completada }
                    : s,
                ),
              }
            : e,
        ),
      };

    case "UPDATE_SERIE":
      return {
        ...state,
        ejercicios: state.ejercicios.map((e) =>
          e.id === action.ejercicioId
            ? {
                ...e,
                series: e.series.map((s) =>
                  s.id === action.serieId
                    ? { ...s, [action.field]: action.value }
                    : s,
                ),
              }
            : e,
        ),
      };

    case "FINISH_WORKOUT":
    case "CANCEL_WORKOUT":
      return { ...initialState };

    default:
      return state;
  }
}

interface AppContextType {
  state: WorkoutState;
  dispatch: React.Dispatch<Action>;
  seriesCompletadas: number;
  seriesTotales: number;
  progreso: number;
  hideFabTemporarily: boolean;
  setHideFabTemporarily: (hidden: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(workoutReducer, initialState);
  const [hideFabTemporarily, setHideFabTemporarily] = useState(false);

  const seriesCompletadas = state.ejercicios.reduce(
    (acc, e) => acc + e.series.filter((s) => s.completada).length,
    0,
  );
  const seriesTotales = state.ejercicios.reduce(
    (acc, e) => acc + e.series.length,
    0,
  );
  const progreso =
    seriesTotales > 0 ? (seriesCompletadas / seriesTotales) * 100 : 0;

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        seriesCompletadas,
        seriesTotales,
        progreso,
        hideFabTemporarily,
        setHideFabTemporarily,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}
