import * as SQLite from "expo-sqlite";
import { VolumeDataPoint } from "../types";

let db: SQLite.SQLiteDatabase;

export async function initDatabase(): Promise<void> {
  db = await SQLite.openDatabaseAsync("gymtracker.db");

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS entrenamientos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT NOT NULL,
      tipo_rutina TEXT NOT NULL,
      volumen_total REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS detalles_ejercicio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entrenamiento_id INTEGER NOT NULL,
      nombre_ejercicio TEXT NOT NULL,
      series INTEGER NOT NULL,
      repeticiones INTEGER NOT NULL,
      peso REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (entrenamiento_id) REFERENCES entrenamientos(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS preferencias (
      clave TEXT PRIMARY KEY,
      valor TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mediciones_corporales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT NOT NULL,
      peso REAL,
      grasa_corporal REAL,
      masa_muscular REAL,
      grasa_visceral REAL,
      bmi REAL,
      rm_kcal REAL,
      body_age REAL
    );
  `);

  try {
    await db.execAsync(`ALTER TABLE mediciones_corporales ADD COLUMN body_age REAL`);
  } catch {} // column may already exist
}

export async function getPref(clave: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ valor: string }>(
    "SELECT valor FROM preferencias WHERE clave = ?",
    clave
  );
  return row?.valor ?? null;
}

export async function setPref(clave: string, valor: string): Promise<void> {
  await db.runAsync(
    "INSERT OR REPLACE INTO preferencias (clave, valor) VALUES (?, ?)",
    clave,
    valor
  );
}

export async function saveWorkout(
  tipoRutina: string,
  ejercicios: {
    nombre: string;
    series: number;
    repeticiones: number;
    peso: number;
  }[]
): Promise<void> {
  const fecha = new Date().toISOString().split("T")[0];
  const volumenTotal = ejercicios.reduce(
    (acc, e) => acc + e.series * e.repeticiones * e.peso,
    0
  );

  const result = await db.runAsync(
    "INSERT INTO entrenamientos (fecha, tipo_rutina, volumen_total) VALUES (?, ?, ?)",
    fecha,
    tipoRutina,
    volumenTotal
  );

  for (const ejercicio of ejercicios) {
    await db.runAsync(
      "INSERT INTO detalles_ejercicio (entrenamiento_id, nombre_ejercicio, series, repeticiones, peso) VALUES (?, ?, ?, ?, ?)",
      result.lastInsertRowId,
      ejercicio.nombre,
      ejercicio.series,
      ejercicio.repeticiones,
      ejercicio.peso
    );
  }
}

export async function getLastSessionData(
  nombreEjercicio: string
): Promise<{ repeticiones: number; peso: number } | null> {
  const row = await db.getFirstAsync<{
    repeticiones: number;
    peso: number;
  }>(
    `SELECT repeticiones, peso FROM detalles_ejercicio
     WHERE nombre_ejercicio = ?
     ORDER BY id DESC LIMIT 1`,
    nombreEjercicio
  );
  return row ?? null;
}

export async function getVolumeHistory(): Promise<VolumeDataPoint[]> {
  const rows = await db.getAllAsync<VolumeDataPoint>(
    `SELECT fecha, SUM(volumen_total) as volumen FROM entrenamientos
     GROUP BY fecha ORDER BY fecha ASC`
  );
  return rows;
}

export async function getTotalWorkouts(): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM entrenamientos"
  );
  return row?.count ?? 0;
}

export async function getTotalVolumen(): Promise<number> {
  const row = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(volumen_total), 0) as total FROM entrenamientos"
  );
  return row?.total ?? 0;
}

export async function getFirstWorkoutDate(): Promise<string | null> {
  const row = await db.getFirstAsync<{ fecha: string }>(
    "SELECT fecha FROM entrenamientos ORDER BY fecha ASC LIMIT 1"
  );
  return row?.fecha ?? null;
}

export interface MedicionCorporal {
  id: number;
  fecha: string;
  peso: number | null;
  grasa_corporal: number | null;
  masa_muscular: number | null;
  grasa_visceral: number | null;
  bmi: number | null;
  rm_kcal: number | null;
  body_age: number | null;
}

export async function insertMedicion(m: Omit<MedicionCorporal, "id">): Promise<void> {
  await db.runAsync(
    `INSERT INTO mediciones_corporales (fecha, peso, grasa_corporal, masa_muscular, grasa_visceral, bmi, rm_kcal, body_age)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    m.fecha, m.peso, m.grasa_corporal, m.masa_muscular, m.grasa_visceral, m.bmi, m.rm_kcal, m.body_age
  );
}

export async function getAllMediciones(): Promise<MedicionCorporal[]> {
  const rows = await db.getAllAsync<MedicionCorporal>(
    "SELECT * FROM mediciones_corporales ORDER BY fecha DESC"
  );
  return rows;
}

export async function getLatestMedicion(): Promise<MedicionCorporal | null> {
  const row = await db.getFirstAsync<MedicionCorporal>(
    "SELECT * FROM mediciones_corporales ORDER BY fecha DESC LIMIT 1"
  );
  return row ?? null;
}

export async function deleteMedicion(id: number): Promise<void> {
  await db.runAsync("DELETE FROM mediciones_corporales WHERE id = ?", id);
}
