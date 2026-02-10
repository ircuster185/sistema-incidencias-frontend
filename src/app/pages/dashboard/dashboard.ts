import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { ProgressBarModule } from 'primeng/progressbar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';
import { DividerModule } from 'primeng/divider';
import { IncidenciaService } from '../../services/incidencia.service';
import { Subscription, interval } from 'rxjs';
import { DashboardData } from '../../models/dashboard.model';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ChartModule,
    ProgressBarModule,
    ButtonModule,
    AvatarModule,
    TooltipModule,
    SkeletonModule,
    DividerModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8 text-center">
        <h1 class="text-4xl font-bold text-gray-900 mb-3">Panel de Control</h1>
        <p class="text-lg text-gray-600 max-w-3xl mx-auto">
          Visión general del sistema de gestión de incidencias. Monitoreo en tiempo real de métricas clave y desempeño.
        </p>
      </div>

      <!-- Estadísticas Principales -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Total Incidencias -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
          <div class="flex items-center justify-between mb-4">
            <div class="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <i class="pi pi-inbox text-2xl text-blue-600"></i>
            </div>
            <span class="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Total</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-2">{{dashboardData?.totalIncidencias || 0}}</h3>
          <p class="text-gray-600">Incidencias registradas</p>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <div class="flex items-center text-sm">
              <i class="pi pi-chart-line text-green-500 mr-2"></i>
              <span class="text-green-600 font-medium">+12% este mes</span>
            </div>
          </div>
        </div>

        <!-- Incidencias Abiertas -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
          <div class="flex items-center justify-between mb-4">
            <div class="h-12 w-12 bg-red-100 rounded-xl flex items-center justify-center">
              <i class="pi pi-exclamation-triangle text-2xl text-red-600"></i>
            </div>
            <span class="text-sm font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">Pendientes</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-2">{{dashboardData?.abiertas || 0}}</h3>
          <p class="text-gray-600">Requieren atención</p>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <div class="flex items-center text-sm">
              <i class="pi pi-clock text-yellow-500 mr-2"></i>
              <span class="text-yellow-600 font-medium">Esperando asignación</span>
            </div>
          </div>
        </div>

        <!-- En Progreso -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
          <div class="flex items-center justify-between mb-4">
            <div class="h-12 w-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <i class="pi pi-spinner text-2xl text-yellow-600 animate-spin"></i>
            </div>
            <span class="text-sm font-medium text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">Activas</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-2">{{dashboardData?.enProgreso || 0}}</h3>
          <p class="text-gray-600">En seguimiento</p>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <div class="flex items-center text-sm">
              <i class="pi pi-users text-blue-500 mr-2"></i>
              <span class="text-blue-600 font-medium">Equipo trabajando</span>
            </div>
          </div>
        </div>

        <!-- Resueltas -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
          <div class="flex items-center justify-between mb-4">
            <div class="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center">
              <i class="pi pi-check-circle text-2xl text-green-600"></i>
            </div>
            <span class="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">Completadas</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-2">{{dashboardData?.resueltas || 0}}</h3>
          <p class="text-gray-600">Finalizadas satisfactoriamente</p>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <div class="flex items-center text-sm">
              <i class="pi pi-thumbs-up text-green-500 mr-2"></i>
              <span class="text-green-600 font-medium">+8% eficiencia</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Gráficos y Métricas -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <!-- Gráfico de Distribución -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-gray-900">Distribución por Estado</h2>
              <div class="flex space-x-2">
                <button pButton pRipple icon="pi pi-download" severity="secondary" size="small"></button>
                <button pButton pRipple icon="pi pi-filter" severity="secondary" size="small"></button>
              </div>
            </div>
            @if (loading) {
              <div class="h-64 flex items-center justify-center">
                <p-skeleton width="100%" height="100%"></p-skeleton>
              </div>
            } @else {
              <div class="h-64">
                <p-chart type="doughnut" [data]="estadoChartData" [options]="doughnutOptions"></p-chart>
              </div>
            }
          </div>
        </div>

        <!-- Métricas SLA -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 class="text-xl font-bold text-gray-900 mb-6">Métricas de SLA</h2>
          
          <!-- Indicador Circular -->
          <div class="flex flex-col items-center mb-6">
            <div class="relative w-40 h-40 mb-4">
              <div class="w-full h-full rounded-full border-8 border-gray-200 relative overflow-hidden">
                <div class="absolute inset-0 rounded-full border-8 border-green-500 transition-all duration-1000"
                     [style.clipPath]="'inset(0 ' + (100 - (dashboardData?.porcentajeSLACumplido || 0)) + '% 0 0)'">
                </div>
                <div class="absolute inset-0 flex items-center justify-center">
                  <div class="text-center">
                    <div class="text-3xl font-bold text-gray-900">{{dashboardData?.porcentajeSLACumplido || 0 | number:'1.0-0'}}%</div>
                    <div class="text-sm text-gray-500">Cumplimiento</div>
                  </div>
                </div>
              </div>
            </div>
            <p class="text-gray-600 text-center">Tasa de cumplimiento del Service Level Agreement</p>
          </div>

          <p-divider></p-divider>

          <!-- Tiempos Promedio -->
          <div class="space-y-4 mt-6">
            <div class="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div class="flex items-center">
                <div class="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <i class="pi pi-user-plus text-blue-600"></i>
                </div>
                <div>
                  <p class="text-sm text-gray-600">Tiempo de asignación</p>
                  <p class="text-lg font-bold text-gray-900">{{dashboardData?.tiempoPromedioAsignacion || 0 | number:'1.1-1'}} horas</p>
                </div>
              </div>
              <span class="text-sm font-medium text-blue-600">Promedio</span>
            </div>

            <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div class="flex items-center">
                <div class="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <i class="pi pi-check text-green-600"></i>
                </div>
                <div>
                  <p class="text-sm text-gray-600">Tiempo de resolución</p>
                  <p class="text-lg font-bold text-gray-900">{{dashboardData?.tiempoPromedioResolucion || 0 | number:'1.1-1'}} horas</p>
                </div>
              </div>
              <span class="text-sm font-medium text-green-600">Promedio</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Prioridades y Departamentos -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <!-- Prioridades -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 class="text-xl font-bold text-gray-900 mb-6">Distribución por Prioridad</h2>
          <div class="space-y-4">
            @for (item of prioridadesData; track item.label) {
              <div class="space-y-2">
                <div class="flex justify-between items-center">
                  <div class="flex items-center">
                    <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3" [ngClass]="item.bgColor">
                      <i [class]="item.icon" [ngClass]="item.textColor"></i>
                    </div>
                    <span class="font-medium">{{item.label}}</span>
                  </div>
                  <div class="text-right">
                    <span class="font-bold text-gray-900">{{item.value}}</span>
                    <span class="text-sm text-gray-500 ml-2">({{item.porcentaje | number:'1.1-1'}}%)</span>
                  </div>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2.5">
                  <div class="h-2.5 rounded-full transition-all duration-1000" [ngClass]="item.barColor" [style.width.%]="item.porcentaje"></div>
                </div>
                <div class="flex justify-between text-xs text-gray-500">
                  <span>SLA máximo: {{item.sla}} horas</span>
                  <span>Tiempo promedio: {{item.tiempoPromedio || 0 | number:'1.1-1'}}h</span>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Top Departamentos -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-900">Departamentos con más incidencias</h2>
            <span class="text-sm text-gray-500">Top 5</span>
          </div>
          <div class="space-y-3">
            @for (depto of departamentosData; track depto.nombre; let i = $index) {
              <div class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                <div class="flex items-center">
                  <div class="h-10 w-10 rounded-lg bg-gradient-to-br from-primary-100 to-primary-50 flex items-center justify-center mr-3">
                    <span class="font-bold text-primary-600">{{i + 1}}</span>
                  </div>
                  <div>
                    <p class="font-medium text-gray-900">{{depto.nombre}}</p>
                    <p class="text-sm text-gray-500">{{depto.cantidad}} incidencias</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-bold text-gray-900">{{depto.porcentaje | number:'1.1-1'}}%</p>
                  <div class="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
                    <div class="h-full bg-primary-500 transition-all duration-1000" [style.width.%]="depto.porcentaje"></div>
                  </div>
                </div>
              </div>
            }
            @if (departamentosData.length === 0 && !loading) {
              <div class="text-center py-8 text-gray-500">
                <i class="pi pi-building text-3xl mb-2"></i>
                <p>No hay datos de departamentos</p>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Acciones Rápidas -->
      <div class="bg-gradient-to-r from-primary-50 to-blue-50 rounded-2xl shadow-lg p-8 border border-primary-100">
        <div class="text-center mb-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-2">Acciones Rápidas</h2>
          <p class="text-gray-600">Gestiona el sistema de manera eficiente</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button pButton 
                  pRipple
                  [routerLink]="['/incidencias/nueva']"
                  icon="pi pi-plus" 
                  label="Nueva Incidencia"
                  severity="primary"
                  class="w-full h-12 justify-center"></button>
          
          <button pButton 
                  pRipple
                  [routerLink]="['/incidencias']"
                  icon="pi pi-list" 
                  label="Ver Todas"
                  severity="secondary"
                  class="w-full h-12 justify-center"></button>
          
          <button pButton 
                  pRipple
                  icon="pi pi-file-pdf" 
                  label="Exportar PDF"
                  severity="help"
                  class="w-full h-12 justify-center"></button>
          
          <button pButton 
                  pRipple
                  icon="pi pi-cog" 
                  label="Configuración"
                  severity="success"
                  class="w-full h-12 justify-center"></button>
        </div>
      </div>

      <!-- Footer del Dashboard -->
      <div class="mt-8 text-center text-gray-500 text-sm">
        <p>Última actualización: {{ultimaActualizacion | date:'dd/MM/yyyy HH:mm:ss'}}</p>
        <p class="mt-1">Sistema de Gestión de Incidencias v1.0</p>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  dashboardData?: DashboardData;
  loading = true;
  ultimaActualizacion = new Date();
  private refreshSubscription?: Subscription;

  estadoChartData: any;
  prioridadesData: any[] = [];
  departamentosData: any[] = [];

  doughnutOptions = {
    plugins: {
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12
          }
        }
      }
    },
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%'
  };

  constructor(private incidenciaService: IncidenciaService) {}

  ngOnInit(): void {
    this.cargarDashboard();
    
    // Auto-refresh cada 30 segundos
    this.refreshSubscription = interval(30000).subscribe(() => {
      this.cargarDashboard();
    });
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  cargarDashboard(): void {
    this.loading = true;
    this.incidenciaService.obtenerDashboard().subscribe({
      next: (data) => {
        this.dashboardData = data;
        this.ultimaActualizacion = new Date();
        this.procesarDatos();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar dashboard:', error);
        this.loading = false;
      }
    });
  }

  procesarDatos(): void {
    if (!this.dashboardData) return;

    // Gráfico de estado
    this.estadoChartData = {
      labels: ['Abiertas', 'Asignadas', 'En Progreso', 'Resueltas', 'Cerradas'],
      datasets: [{
        data: [
          this.dashboardData.abiertas,
          this.dashboardData.asignadas,
          this.dashboardData.enProgreso,
          this.dashboardData.resueltas,
          this.dashboardData.cerradas
        ],
        backgroundColor: [
          '#EF4444', '#F59E0B', '#3B82F6', '#10B981', '#6B7280'
        ],
        hoverBackgroundColor: [
          '#DC2626', '#D97706', '#2563EB', '#059669', '#4B5563'
        ],
        borderWidth: 0,
        borderRadius: 5
      }]
    };

    // Prioridades
    this.prioridadesData = [
      {
        label: 'Alta',
        value: this.dashboardData.prioridadAlta,
        porcentaje: this.calcularPorcentaje(this.dashboardData.prioridadAlta, this.dashboardData.totalIncidencias),
        bgColor: 'bg-red-100',
        textColor: 'text-red-600',
        barColor: 'bg-red-500',
        icon: 'pi pi-flag',
        sla: 16,
        tiempoPromedio: 8.5
      },
      {
        label: 'Media',
        value: this.dashboardData.prioridadMedia,
        porcentaje: this.calcularPorcentaje(this.dashboardData.prioridadMedia, this.dashboardData.totalIncidencias),
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-600',
        barColor: 'bg-yellow-500',
        icon: 'pi pi-flag-fill',
        sla: 54,
        tiempoPromedio: 24.3
      },
      {
        label: 'Baja',
        value: this.dashboardData.prioridadBaja,
        porcentaje: this.calcularPorcentaje(this.dashboardData.prioridadBaja, this.dashboardData.totalIncidencias),
        bgColor: 'bg-green-100',
        textColor: 'text-green-600',
        barColor: 'bg-green-500',
        icon: 'pi pi-flag',
        sla: 96,
        tiempoPromedio: 48.7
      }
    ];

    // Departamentos
    if (this.dashboardData.incidenciasPorDepartamento) {
      this.departamentosData = Object.entries(this.dashboardData.incidenciasPorDepartamento)
        .map(([nombre, cantidad]) => ({
          nombre,
          cantidad,
          porcentaje: this.calcularPorcentaje(cantidad, this.dashboardData!.totalIncidencias)
        }))
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 5);
    }
  }

  calcularPorcentaje(valor: number, total: number): number {
    if (total === 0) return 0;
    return (valor / total) * 100;
  }
}