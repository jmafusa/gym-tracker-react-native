import { VolumeDataPoint } from "../types";

const STORAGE_KEY = "gymtracker_db";

interface EntrenamientoRow {
  id: number;
  fecha: string;
  tipo_rutina: string;
  volumen_total: number;
}

interface DetalleRow {
  id: number;
  entrenamiento_id: number;
  nombre_ejercicio: string;
  series: number;
  repeticiones: number;
  peso: number;
}

interface PrefRow {
  clave: string;
  valor: string;
}

interface MedicionRow {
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

interface DbSchema {
  entrenamientos: EntrenamientoRow[];
  detalles_ejercicio: DetalleRow[];
  preferencias: PrefRow[];
  mediciones: MedicionRow[];
  seqId: number;
  seqDetalle: number;
  seqMedicion: number;
}

function readDb(): DbSchema {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        entrenamientos: parsed.entrenamientos ?? [],
        detalles_ejercicio: parsed.detalles_ejercicio ?? [],
        preferencias: parsed.preferencias ?? [],
        mediciones: parsed.mediciones ?? [],
        seqId: parsed.seqId ?? 0,
        seqDetalle: parsed.seqDetalle ?? 0,
        seqMedicion: parsed.seqMedicion ?? 0,
      };
    }
  } catch {}
  return {
    entrenamientos: [],
    detalles_ejercicio: [],
    preferencias: [],
    mediciones: [],
    seqId: 0,
    seqDetalle: 0,
    seqMedicion: 0,
  };
}

function writeDb(db: DbSchema): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export async function initDatabase(): Promise<void> {
  readDb();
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
  const db = readDb();
  const fecha = new Date().toISOString().split("T")[0];
  const volumenTotal = ejercicios.reduce(
    (acc, e) => acc + e.series * e.repeticiones * e.peso,
    0
  );

  db.seqId += 1;
  const entrenamientoId = db.seqId;

  db.entrenamientos.push({
    id: entrenamientoId,
    fecha,
    tipo_rutina: tipoRutina,
    volumen_total: volumenTotal,
  });

  for (const ejercicio of ejercicios) {
    db.seqDetalle += 1;
    db.detalles_ejercicio.push({
      id: db.seqDetalle,
      entrenamiento_id: entrenamientoId,
      nombre_ejercicio: ejercicio.nombre,
      series: ejercicio.series,
      repeticiones: ejercicio.repeticiones,
      peso: ejercicio.peso,
    });
  }

  writeDb(db);
}

export async function getLastSessionData(
  nombreEjercicio: string
): Promise<{ repeticiones: number; peso: number } | null> {
  const db = readDb();
  const rows = db.detalles_ejercicio
    .filter((d) => d.nombre_ejercicio === nombreEjercicio)
    .sort((a, b) => b.id - a.id);

  if (rows.length === 0) return null;
  return { repeticiones: rows[0].repeticiones, peso: rows[0].peso };
}

export async function getPref(clave: string): Promise<string | null> {
  const db = readDb();
  const row = db.preferencias.find((p) => p.clave === clave);
  return row?.valor ?? null;
}

export async function setPref(clave: string, valor: string): Promise<void> {
  const db = readDb();
  const idx = db.preferencias.findIndex((p) => p.clave === clave);
  if (idx >= 0) {
    db.preferencias[idx].valor = valor;
  } else {
    db.preferencias.push({ clave, valor });
  }
  writeDb(db);
}

export async function getVolumeHistory(): Promise<VolumeDataPoint[]> {
  const db = readDb();
  const grouped: Record<string, number> = {};

  for (const e of db.entrenamientos) {
    const key = e.fecha;
    grouped[key] = (grouped[key] ?? 0) + e.volumen_total;
  }

  return Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([fecha, volumen]) => ({ fecha, volumen }));
}

export async function getTotalWorkouts(): Promise<number> {
  const db = readDb();
  return db.entrenamientos.length;
}

export async function getTotalVolumen(): Promise<number> {
  const db = readDb();
  return db.entrenamientos.reduce((acc, e) => acc + e.volumen_total, 0);
}

export async function getFirstWorkoutDate(): Promise<string | null> {
  const db = readDb();
  if (db.entrenamientos.length === 0) return null;
  return db.entrenamientos.sort((a, b) => a.fecha.localeCompare(b.fecha))[0].fecha;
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
  const db = readDb();
  db.seqMedicion += 1;
  db.mediciones.push({ id: db.seqMedicion, ...m });
  writeDb(db);
}

export async function getAllMediciones(): Promise<MedicionCorporal[]> {
  const db = readDb();
  return db.mediciones.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
}

export async function getLatestMedicion(): Promise<MedicionCorporal | null> {
  const all = await getAllMediciones();
  return all[0] ?? null;
}

export async function deleteMedicion(id: number): Promise<void> {
  const db = readDb();
  db.mediciones = db.mediciones.filter((m) => m.id !== id);
  writeDb(db);
}
