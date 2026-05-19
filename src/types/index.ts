export interface Entrenamiento {
  id: number;
  fecha: string;
  tipo_rutina: string;
  volumen_total: number;
}

export interface DetalleEjercicio {
  id: number;
  entrenamiento_id: number;
  nombre_ejercicio: string;
  series: number;
  repeticiones: number;
  peso: number;
}

export interface Serie {
  id: string;
  numero: number;
  repeticiones: number;
  peso: number;
  completada: boolean;
}

export interface Ejercicio {
  id: string;
  nombre: string;
  series: Serie[];
}

export interface WorkoutState {
  tipoRutina: string;
  ejercicios: Ejercicio[];
  fecha: string;
  activo: boolean;
}

export interface VolumeDataPoint {
  fecha: string;
  volumen: number;
}
