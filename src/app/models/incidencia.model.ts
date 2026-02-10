export interface Incidencia {
  id?: number;
  fechaCreacion: string;

  usuario: string;
  departamento: string;
  descripcion: string;
  numeroCasoASInfo?: string;

  estado: string;
  prioridad?: string;

  fechaAsignacion?: string;
  fechaResuelta?: string;
  fechaCierre?: string;

  responsable?: string;

  tiempoCerrarDias?: number;
  tiempoDesdeAsignacion?: number;
  tiempoResuelta?: number;
  horasASInfo?: number;
  slaCumplido?: boolean;

  tiempoAsignacionTexto?: string;
  tiempoResolucionTexto?: string;
  tiempoTrabajoActivoTexto?: string;
}

export interface IncidenciaRequest {
  fechaCreacion: string;

  usuario: string;
  departamento: string;
  descripcion: string;

  numeroCasoASInfo?: string;

  estado: string;
  prioridad?: string;

  fechaAsignacion?: string;
  fechaResuelta?: string;
  fechaCierre?: string;

  responsable?: string;

  tiempoAsignacionTexto?: string;
  tiempoDesdeAsignacion?: number;

  tiempoResolucionTexto?: string;
  tiempoResuelta?: number;

  tiempoTrabajoActivoTexto?: string;
  tiempoCerrarDias?: number;

  horasASInfo?: number;
}