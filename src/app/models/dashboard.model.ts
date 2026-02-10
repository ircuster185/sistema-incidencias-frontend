export interface DashboardData {
 totalIncidencias: number;

  abiertas: number;
  asignadas: number;
  enProgreso: number;
  cerradas: number;
  resueltas: number;

  prioridadAlta: number;
  prioridadMedia: number;
  prioridadBaja: number;

  tiempoPromedioAsignacion?: number;
  tiempoPromedioResolucion?: number;
  porcentajeSLACumplido?: number;

  incidenciasPorDepartamento: Record<string, number>;
  incidenciasPorResponsable: Record<string, number>;

  incidenciasPorEstado?: Record<string, number>;
  incidenciasPorPrioridad?: Record<string, number>;
}