import { useState, useRef, useCallback, useEffect } from "react";

export function useRestTimer(initialSeconds: number = 90) {
  const [segundos, setSegundos] = useState(initialSeconds);
  const [activo, setActivo] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const iniciar = useCallback(
    (seg?: number) => {
      clearTimer();
      setSegundos(seg ?? initialSeconds);
      setActivo(true);
    },
    [initialSeconds, clearTimer]
  );

  const detener = useCallback(() => {
    clearTimer();
    setActivo(false);
  }, [clearTimer]);

  const saltar = useCallback(() => {
    clearTimer();
    setSegundos(0);
    setActivo(false);
  }, [clearTimer]);

  const agregar30 = useCallback(() => {
    setSegundos((prev) => prev + 30);
  }, []);

  useEffect(() => {
    if (activo && segundos > 0) {
      intervalRef.current = setInterval(() => {
        setSegundos((prev) => {
          if (prev <= 1) {
            clearTimer();
            setActivo(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return clearTimer;
  }, [activo, clearTimer]);

  return { segundos, activo, iniciar, detener, saltar, agregar30 };
}
