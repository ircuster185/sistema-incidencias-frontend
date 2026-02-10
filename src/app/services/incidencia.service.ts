import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Incidencia, IncidenciaRequest } from '../models/incidencia.model';
import { DashboardData } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class IncidenciaService {

  private apiUrl = `${environment.apiUrl}/incidencias`;

  constructor(private http: HttpClient) {}

  obtenerTodas(): Observable<Incidencia[]> {
    return this.http.get<Incidencia[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Incidencia> {
    return this.http.get<Incidencia>(`${this.apiUrl}/${id}`);
  }

  crear(incidencia: IncidenciaRequest): Observable<Incidencia> {
    return this.http.post<Incidencia>(this.apiUrl, incidencia);
  }

  actualizar(id: number, incidencia: IncidenciaRequest): Observable<Incidencia> {
    return this.http.put<Incidencia>(`${this.apiUrl}/${id}`, incidencia);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  cerrarIncidencia(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/cerrar`, {});
  }

  resolverIncidencia(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/resolver`, {});
  }

  obtenerDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.apiUrl}/dashboard`);
  }

  filtrar(filtros: {
    estado?: string;
    prioridad?: string;
    departamento?: string;
    responsable?: string;
  }): Observable<Incidencia[]> {

    const params: any = {};

    if (filtros.estado) params.estado = filtros.estado;
    if (filtros.prioridad) params.prioridad = filtros.prioridad;
    if (filtros.departamento) params.departamento = filtros.departamento;
    if (filtros.responsable) params.responsable = filtros.responsable;

    return this.http.get<Incidencia[]>(`${this.apiUrl}/filtrar`, { params });
  }

  obtenerPorEstado(estado: string): Observable<Incidencia[]> {
    return this.http.get<Incidencia[]>(`${this.apiUrl}/estado/${estado}`);
  }

  obtenerPorPrioridad(prioridad: string): Observable<Incidencia[]> {
    return this.http.get<Incidencia[]>(`${this.apiUrl}/prioridad/${prioridad}`);
  }

}