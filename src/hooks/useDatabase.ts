import { useState, useEffect } from "react";
import { initDatabase } from "../database/database";

export function useDatabase() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => setReady(true))
      .catch((err) => setError(err));
  }, []);

  return { ready, error };
}
