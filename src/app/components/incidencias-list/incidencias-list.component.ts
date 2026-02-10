import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Table, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ConfirmationService, MessageService } from 'primeng/api';
import { IncidenciaService } from '../../services/incidencia.service';
import { Incidencia } from '../../models/incidencia.model';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-incidencias-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    TagModule,
    TooltipModule,
    SkeletonModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    CardModule,
    RadioButtonModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './incidencias-list.component.html',
})
export class IncidenciasListComponent implements OnInit {
  incidencias: Incidencia[] = [];
  filteredIncidencias: Incidencia[] = [];
  loading = true;
  displayDialog = false;
  guardando = false;

  // Incidencia en edición
  incidenciaEdit: Incidencia = {
    id: undefined,
    fechaCreacion: '',
    fechaAsignacion: undefined,
    fechaResuelta: undefined,
    fechaCierre: undefined,
    usuario: '',
    departamento: '',
    descripcion: '',
    numeroCasoASInfo: '',
    estado: 'ABIERTA',
    prioridad: 'MEDIA',
    responsable: '',
    tiempoCerrarDias: undefined,
    tiempoDesdeAsignacion: undefined,
    tiempoResuelta: undefined,
    horasASInfo: undefined,
    tiempoAsignacionTexto: '',
    tiempoResolucionTexto: '',
    tiempoTrabajoActivoTexto: '',
    slaCumplido: undefined,
  };

  // Filtros
  filtroEstado: string | null = null;
  filtroPrioridad: string | null = null;
  filtroDepartamento: string | null = null;
  sortField: string = 'id';
  sortOrder: number = 1; // 1 para ascendente, -1 para descendente

  // Variables para filtro global
  globalFilter: string = '';

  onSort(event: any): void {
    this.sortField = event.field;
    this.sortOrder = event.order;
    this.filtrarYOrdenarIncidencias();
  }

  filtrarYOrdenarIncidencias(): void {
    // Primero aplicar filtros
    let resultados = this.incidencias.filter((incidencia) => {
      const estadoMatch = !this.filtroEstado || incidencia.estado === this.filtroEstado;
      const prioridadMatch = !this.filtroPrioridad || incidencia.prioridad === this.filtroPrioridad;
      const departamentoMatch =
        !this.filtroDepartamento || incidencia.departamento === this.filtroDepartamento;

      // Filtro global
      const globalMatch =
        !this.globalFilter ||
        incidencia.usuario?.toLowerCase().includes(this.globalFilter.toLowerCase()) ||
        incidencia.departamento?.toLowerCase().includes(this.globalFilter.toLowerCase()) ||
        incidencia.descripcion?.toLowerCase().includes(this.globalFilter.toLowerCase()) ||
        incidencia.numeroCasoASInfo?.toLowerCase().includes(this.globalFilter.toLowerCase());

      return estadoMatch && prioridadMatch && departamentoMatch && globalMatch;
    });

    // Luego aplicar ordenamiento
    if (this.sortField) {
      resultados.sort((a: any, b: any) => {
        const valueA = a[this.sortField];
        const valueB = b[this.sortField];

        // Manejar valores null/undefined
        if (valueA == null && valueB == null) return 0;
        if (valueA == null) return 1 * this.sortOrder;
        if (valueB == null) return -1 * this.sortOrder;

        // Ordenar según tipo de dato
        if (typeof valueA === 'string' && typeof valueB === 'string') {
          return valueA.localeCompare(valueB) * this.sortOrder;
        }
        if (typeof valueA === 'number' && typeof valueB === 'number') {
          return (valueA - valueB) * this.sortOrder;
        }
        if (valueA instanceof Date && valueB instanceof Date) {
          return (valueA.getTime() - valueB.getTime()) * this.sortOrder;
        }

        return 0;
      });
    }

    this.filteredIncidencias = resultados;
  }

  /**
   * Maneja el filtro global
   */
  onGlobalFilter(event: any): void {
    this.globalFilter = event.target.value;
    this.filtrarYOrdenarIncidencias();
  }

  // Tipo de cálculo
  tipoCalculo: '24horas' | 'laboral' = '24horas';

  estados = [
    { label: 'Abierta', value: 'ABIERTA' },
    { label: 'Asignada', value: 'ASIGNADA' },
    { label: 'En Proceso', value: 'EN_PROCESO' },
    { label: 'Resuelta', value: 'RESUELTA' },
    { label: 'Cerrada', value: 'CERRADA' },
  ];

  prioridades = [
    { label: 'Alta', value: 'ALTA' },
    { label: 'Media', value: 'MEDIA' },
    { label: 'Baja', value: 'BAJA' },
  ];

  departamentos = [
    'Contabilidad',
    'Cartera',
    'Ventas',
    'Sistemas',
    'Bodega',
    'Talento Humano',
    'Logística',
    'RRHH',
    'RedPulse',
    'IMMEVi',
    'Técnico',
  ];

  // Tiempos calculados para mostrar en UI
  tiemposCalculados = {
    tiempoAsignacion: { dias: 0, horas: 0, minutos: 0, texto: '' },
    tiempoResolucion: { dias: 0, horas: 0, minutos: 0, texto: '' },
    tiempoTrabajoActivo: { dias: 0, horas: 0, minutos: 0, texto: '' },
  };

  constructor(
    private incidenciaService: IncidenciaService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router,
    private cd: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarIncidencias();
  }

  // ============ CARGA DE DATOS ============

  cargarIncidencias(): void {
    this.loading = true;
    this.incidenciaService.obtenerTodas().subscribe({
      next: (data) => {
        this.incidencias = data;
        this.filteredIncidencias = [...data];
        this.filtrarIncidencias();
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar incidencias',
        });
        this.loading = false;
      },
    });
  }
  @ViewChild('dt') dt!: Table;

  filtrarIncidencias() {
    this.filtrarYOrdenarIncidencias();
  }

  limpiarFiltros(): void {
    this.filtroEstado = null;
    this.filtroPrioridad = null;
    this.filtroDepartamento = null;
    this.filtrarIncidencias();
  }

  // ============ MÉTODOS DE EDICIÓN ============

  abrirDialogoEdicion(incidencia: Incidencia): void {
    // Crear una copia profunda para editar
    this.incidenciaEdit = {
      ...incidencia,
      fechaAsignacion: incidencia.fechaAsignacion || undefined,
      fechaResuelta: incidencia.fechaResuelta || undefined,
      fechaCierre: incidencia.fechaCierre || undefined,
    };
    this.actualizarTiemposCalculados();
    this.displayDialog = true;
  }

  // ============ CÁLCULOS DE TIEMPO ============

  /**
   * Calcula la diferencia en tiempo REAL (24h/día)
   */
  private calcularDiferencia24Horas(
    fechaInicio: Date,
    fechaFin: Date,
  ): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (!fechaInicio || !fechaFin) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'N/A' };
    }

    // Si la fecha de fin es anterior a la de inicio
    if (fechaFin < fechaInicio) {
      console.warn('⚠️  Fecha fin anterior a fecha inicio (24h):', fechaInicio, fechaFin);
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Fecha inválida' };
    }

    const diffMs = fechaFin.getTime() - fechaInicio.getTime();
    const horasTotales = diffMs / (1000 * 60 * 60);

    // Para tiempos menores a 1 día
    if (horasTotales < 24) {
      const horas = Math.floor(horasTotales);
      const minutos = Math.round((horasTotales - horas) * 60);

      return {
        dias: 0,
        horas: horas,
        minutos: minutos,
        horasTotales: parseFloat(horasTotales.toFixed(2)),
        texto: minutos > 0 ? `${horas}h ${minutos}min` : `${horas}h`,
      };
    }

    const dias = Math.floor(horasTotales / 24);
    const horas = Math.floor(horasTotales % 24);
    const minutos = Math.floor((horasTotales * 60) % 60);

    return {
      dias,
      horas,
      minutos,
      horasTotales: parseFloat(horasTotales.toFixed(2)),
      texto: `${dias}d ${horas}h ${minutos}min`,
    };
  }

  /**
   * Calcula la diferencia en tiempo LABORAL (8h/día, excluye sábados y domingos)
   */
  private calcularDiferenciaLaboral(
    fechaInicio: Date,
    fechaFin: Date,
  ): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (!fechaInicio || !fechaFin) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'N/A' };
    }

    // Si las fechas son iguales (mismo día, misma hora)
    if (fechaInicio.getTime() === fechaFin.getTime()) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: '0 horas' };
    }

    // Si la fecha de fin es anterior a la de inicio
    if (fechaFin < fechaInicio) {
      console.warn('⚠️  Fecha fin anterior a fecha inicio:', fechaInicio, fechaFin);
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Fecha inválida' };
    }

    const horaInicioLaboral = 8; // 8:00 AM
    const horaFinLaboral = 17; // 5:00 PM
    const horasPorDiaLaboral = horaFinLaboral - horaInicioLaboral;

    let tiempoLaboralMs = 0;

    // Caso especial: Mismo día pero horas diferentes
    if (fechaInicio.toDateString() === fechaFin.toDateString()) {
      // Verificar si es día laboral (Lunes a Viernes)
      const diaSemana = fechaInicio.getDay();

      if (diaSemana >= 1 && diaSemana <= 5) {
        // Lunes a Viernes
        let inicioDelDia = new Date(fechaInicio);
        let finDelDia = new Date(fechaFin);

        // Ajustar horas dentro del horario laboral
        if (inicioDelDia.getHours() < horaInicioLaboral) {
          inicioDelDia.setHours(horaInicioLaboral, 0, 0, 0);
        } else if (inicioDelDia.getHours() >= horaFinLaboral) {
          // Si empieza después de las 17:00, no cuenta horas ese día
          return {
            dias: 0,
            horas: 0,
            minutos: 0,
            horasTotales: 0,
            texto: '0 horas (fuera horario)',
          };
        }

        if (finDelDia.getHours() > horaFinLaboral) {
          finDelDia.setHours(horaFinLaboral, 0, 0, 0);
        } else if (finDelDia.getHours() < horaInicioLaboral) {
          // Si termina antes de las 8:00, no cuenta horas ese día
          return {
            dias: 0,
            horas: 0,
            minutos: 0,
            horasTotales: 0,
            texto: '0 horas (fuera horario)',
          };
        }

        // Calcular diferencia en el mismo día
        const diferenciaMs = Math.max(0, finDelDia.getTime() - inicioDelDia.getTime());
        const horasTotales = diferenciaMs / (1000 * 60 * 60);

        // Para mismo día, no mostramos días, solo horas y minutos
        const horas = Math.floor(horasTotales);
        const minutos = Math.round((horasTotales - horas) * 60);

        return {
          dias: 0,
          horas: horas,
          minutos: minutos,
          horasTotales: parseFloat(horasTotales.toFixed(2)),
          texto: minutos > 0 ? `${horas}h ${minutos}min` : `${horas}h`,
        };
      } else {
        // Sábado o Domingo
        return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: '0 horas (fin de semana)' };
      }
    }

    // Para fechas diferentes, usa el cálculo original
    let fechaActual = new Date(fechaInicio);

    while (fechaActual < fechaFin) {
      const diaSemana = fechaActual.getDay(); // 0=Domingo, 1=Lunes, ..., 6=Sábado

      // Solo procesar días laborales (Lunes a Viernes)
      if (diaSemana >= 1 && diaSemana <= 5) {
        // Determinar horas del día actual
        let inicioDelDia = new Date(fechaActual);
        inicioDelDia.setHours(horaInicioLaboral, 0, 0, 0);

        let finDelDia = new Date(fechaActual);
        finDelDia.setHours(horaFinLaboral, 0, 0, 0);

        // Si es el primer día (día de inicio)
        if (fechaActual.toDateString() === fechaInicio.toDateString()) {
          inicioDelDia = new Date(fechaInicio);

          // Si la hora de inicio es antes de las 8:00, ajustar a 8:00
          if (fechaInicio.getHours() < horaInicioLaboral) {
            inicioDelDia.setHours(horaInicioLaboral, 0, 0, 0);
          }
          // Si la hora de inicio es después de las 17:00, no contar este día
          else if (fechaInicio.getHours() >= horaFinLaboral) {
            inicioDelDia = finDelDia; // No contar horas este día
          }
        }

        // Si es el último día (día de fin)
        if (fechaActual.toDateString() === fechaFin.toDateString()) {
          finDelDia = new Date(fechaFin);

          // Si la hora de fin es después de las 17:00, ajustar a 17:00
          if (fechaFin.getHours() > horaFinLaboral) {
            finDelDia.setHours(horaFinLaboral, 0, 0, 0);
          }
          // Si la hora de fin es antes de las 8:00, no contar este día
          else if (fechaFin.getHours() < horaInicioLaboral) {
            finDelDia = inicioDelDia; // No contar horas este día
          }
        }

        // Calcular horas laborales de este día
        const horasDiaMs = Math.max(0, finDelDia.getTime() - inicioDelDia.getTime());
        tiempoLaboralMs += horasDiaMs;
      }

      // Avanzar al siguiente día a las 00:00
      fechaActual.setDate(fechaActual.getDate() + 1);
      fechaActual.setHours(0, 0, 0, 0);
    }

    // Convertir milisegundos a días, horas y minutos laborales
    const horasTotalesLaborales = tiempoLaboralMs / (1000 * 60 * 60);
    const diasLaborales = Math.floor(horasTotalesLaborales / horasPorDiaLaboral);
    const horasRestantesLaborales = horasTotalesLaborales % horasPorDiaLaboral;
    const horasLaborales = Math.floor(horasRestantesLaborales);
    const minutosLaborales = Math.round((horasRestantesLaborales - horasLaborales) * 60);

    // Formatear texto
    let texto = '';
    if (diasLaborales > 0) {
      texto += `${diasLaborales} ${diasLaborales === 1 ? 'día' : 'días'}`;
    }

    if (horasLaborales > 0 || minutosLaborales > 0) {
      if (texto) texto += ', ';
      if (horasLaborales > 0) {
        texto += `${horasLaborales} ${horasLaborales === 1 ? 'hora' : 'horas'}`;
      }
      if (minutosLaborales > 0) {
        if (horasLaborales > 0) texto += ' ';
        texto += `${minutosLaborales} min`;
      }
    }

    if (!texto) {
      texto = 'Menos de 1 hora';
    }

    return {
      dias: diasLaborales,
      horas: horasLaborales,
      minutos: minutosLaborales,
      horasTotales: parseFloat(horasTotalesLaborales.toFixed(2)),
      texto: texto,
    };
  }

  /**
   * Método genérico que usa el tipo de cálculo seleccionado
   */
  private calcularDiferencia(
    fechaInicio: Date,
    fechaFin: Date,
  ): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (this.tipoCalculo === 'laboral') {
      return this.calcularDiferenciaLaboral(fechaInicio, fechaFin);
    } else {
      return this.calcularDiferencia24Horas(fechaInicio, fechaFin);
    }
  }

  /**
   * Calcula el tiempo de asignación según el tipo seleccionado
   */
  calcularTiempoAsignacion(): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (!this.incidenciaEdit.fechaCreacion || !this.incidenciaEdit.fechaAsignacion) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Pendiente' };
    }

    try {
      const fechaCreacion = new Date(this.incidenciaEdit.fechaCreacion);
      const fechaAsignacion = new Date(this.incidenciaEdit.fechaAsignacion);
      return this.calcularDiferencia(fechaCreacion, fechaAsignacion);
    } catch (error) {
      console.error('Error calculando tiempo de asignación:', error);
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Error' };
    }
  }

  /**
   * Calcula el tiempo de resolución según el tipo seleccionado
   */
  calcularTiempoResolucion(): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (!this.incidenciaEdit.fechaCreacion || !this.incidenciaEdit.fechaResuelta) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'N/A' };
    }

    try {
      const fechaCreacion = new Date(this.incidenciaEdit.fechaCreacion);
      const fechaResuelta = new Date(this.incidenciaEdit.fechaResuelta);
      return this.calcularDiferencia(fechaCreacion, fechaResuelta);
    } catch (error) {
      console.error('Error calculando tiempo de resolución:', error);
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Error' };
    }
  }

  /**
   * Calcula el tiempo de trabajo activo según el tipo seleccionado
   */
  calcularTiempoTrabajoActivo(): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (!this.incidenciaEdit.fechaAsignacion || !this.incidenciaEdit.fechaResuelta) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'N/A' };
    }

    try {
      const fechaAsignacion = new Date(this.incidenciaEdit.fechaAsignacion);
      const fechaResuelta = new Date(this.incidenciaEdit.fechaResuelta);
      return this.calcularDiferencia(fechaAsignacion, fechaResuelta);
    } catch (error) {
      console.error('Error calculando tiempo trabajo activo:', error);
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Error' };
    }
  }

  /**
   * Calcula el tiempo de cierre según el tipo seleccionado
   */
  calcularTiempoCierre(): {
    dias: number;
    horas: number;
    minutos: number;
    horasTotales: number;
    texto: string;
  } {
    if (!this.incidenciaEdit.fechaResuelta || !this.incidenciaEdit.fechaCierre) {
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'N/A' };
    }

    try {
      const fechaResuelta = new Date(this.incidenciaEdit.fechaResuelta);
      const fechaCierre = new Date(this.incidenciaEdit.fechaCierre);
      return this.calcularDiferencia(fechaResuelta, fechaCierre);
    } catch (error) {
      console.error('Error calculando tiempo cierre:', error);
      return { dias: 0, horas: 0, minutos: 0, horasTotales: 0, texto: 'Error' };
    }
  }

  /**
   * Calcula horas ASInfo vs SLA - Siempre usar horas reales (24h) para SLA
   */
  private calcularHorasASInfo(): number | undefined {
    if (
      !this.incidenciaEdit.fechaCreacion ||
      !this.incidenciaEdit.fechaResuelta ||
      !this.incidenciaEdit.prioridad
    ) {
      return undefined;
    }

    try {
      const fechaCreacion = new Date(this.incidenciaEdit.fechaCreacion);
      const fechaResuelta = new Date(this.incidenciaEdit.fechaResuelta);
      const tiempoReal = this.calcularDiferencia24Horas(fechaCreacion, fechaResuelta);

      let horasSLA = 0;
      switch (this.incidenciaEdit.prioridad) {
        case 'ALTA':
          horasSLA = 16;
          break;
        case 'MEDIA':
          horasSLA = 54;
          break;
        case 'BAJA':
          horasSLA = 96;
          break;
        default:
          return undefined;
      }

      return parseFloat((tiempoReal.horasTotales - horasSLA).toFixed(2));
    } catch (error) {
      console.error('Error calculando horas ASInfo:', error);
      return undefined;
    }
  }

  /**
   * Actualiza todos los cálculos de tiempo
   */
  actualizarTiemposCalculados(): void {
    console.log('🔄 Actualizando cálculos - Tipo:', this.tipoCalculo);

    // 1. Tiempo de asignación
    const tiempoAsignacion = this.calcularTiempoAsignacion();
    this.tiemposCalculados.tiempoAsignacion = {
      dias: tiempoAsignacion.dias,
      horas: tiempoAsignacion.horas,
      minutos: tiempoAsignacion.minutos,
      texto: tiempoAsignacion.texto,
    };
    this.incidenciaEdit.tiempoDesdeAsignacion = tiempoAsignacion.horasTotales;
    this.incidenciaEdit.tiempoAsignacionTexto = tiempoAsignacion.texto;

    // 2. Tiempo de resolución
    const tiempoResolucion = this.calcularTiempoResolucion();
    this.tiemposCalculados.tiempoResolucion = {
      dias: tiempoResolucion.dias,
      horas: tiempoResolucion.horas,
      minutos: tiempoResolucion.minutos,
      texto: tiempoResolucion.texto,
    };
    this.incidenciaEdit.tiempoResuelta = tiempoResolucion.horasTotales;
    this.incidenciaEdit.tiempoResolucionTexto = tiempoResolucion.texto;

    // 3. Tiempo de trabajo activo
    const tiempoTrabajoActivo = this.calcularTiempoTrabajoActivo();
    this.tiemposCalculados.tiempoTrabajoActivo = {
      dias: tiempoTrabajoActivo.dias,
      horas: tiempoTrabajoActivo.horas,
      minutos: tiempoTrabajoActivo.minutos,
      texto: tiempoTrabajoActivo.texto,
    };
    this.incidenciaEdit.tiempoTrabajoActivoTexto = tiempoTrabajoActivo.texto;

    // 4. Tiempo de cierre
    const tiempoCierre = this.calcularTiempoCierre();
    this.incidenciaEdit.tiempoCerrarDias = parseFloat((tiempoCierre.horasTotales / 24).toFixed(2));

    // 5. Horas ASInfo (SLA) - Siempre calcular con horas reales
    this.incidenciaEdit.horasASInfo = this.calcularHorasASInfo();
    this.incidenciaEdit.slaCumplido =
      this.incidenciaEdit.horasASInfo !== undefined
        ? this.incidenciaEdit.horasASInfo <= 0
        : undefined;

    console.log('📊 Cálculos actualizados:', {
      tipo: this.tipoCalculo,
      tiempoDesdeAsignacion: this.incidenciaEdit.tiempoDesdeAsignacion,
      tiempoResuelta: this.incidenciaEdit.tiempoResuelta,
      tiempoCerrarDias: this.incidenciaEdit.tiempoCerrarDias,
      horasASInfo: this.incidenciaEdit.horasASInfo,
      slaCumplido: this.incidenciaEdit.slaCumplido,
    });
  }

  /**
   * Cambia el tipo de cálculo y actualiza
   */
  cambiarTipoCalculo(tipo: '24horas' | 'laboral'): void {
    this.tipoCalculo = tipo;
    this.actualizarTiemposCalculados();
  }

  /**
   * Obtiene la descripción del tipo de cálculo
   */
  getDescripcionTipoCalculo(): string {
    return this.tipoCalculo === '24horas'
      ? 'Cálculo en tiempo real (24 horas)'
      : 'Cálculo laboral (8h/día, excluye sáb/dom)';
  }

  /**
   * Obtiene el icono según tipo de cálculo
   */
  getIconoTipoCalculo(): string {
    return this.tipoCalculo === '24horas' ? 'pi pi-clock' : 'pi pi-briefcase';
  }

  // ============ GUARDAR EDICIÓN ============

  guardarEdicion(): void {
    if (!this.incidenciaEdit.id) return;

    if (this.incidenciaEdit.fechaAsignacion && this.incidenciaEdit.estado === 'ABIERTA') {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail:
          'Para guardar una fecha de asignación, la incidencia no puede estar en estado ABIERTA.',
      });
      return;
    }

    // 2. Si tiene fecha resuelta, no puede seguir en ASIGNADA
    if (this.incidenciaEdit.fechaResuelta && this.incidenciaEdit.estado === 'ASIGNADA') {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail:
          'Para guardar una fecha de resolución, la incidencia no puede estar en estado ASIGNADA.',
      });
      return;
    }
    this.guardando = true;

    // 1. Actualizar cálculos finales
    this.actualizarTiemposCalculados();

    // 2. Preparar datos para enviar (coincide con IncidenciaRequest)
    const incidenciaActualizada: any = {
      // Campos básicos
      usuario: this.incidenciaEdit.usuario || '',
      departamento: this.incidenciaEdit.departamento || '',
      descripcion: this.incidenciaEdit.descripcion || '',
      estado: this.incidenciaEdit.estado || 'ABIERTA',
      prioridad: this.incidenciaEdit.prioridad || 'MEDIA',
      numeroCasoASInfo: this.incidenciaEdit.numeroCasoASInfo || '',
      responsable: this.incidenciaEdit.responsable || '',

      // Fechas
      fechaCreacion: this.incidenciaEdit.fechaCreacion,
      fechaAsignacion: this.incidenciaEdit.fechaAsignacion,
      fechaResuelta: this.incidenciaEdit.fechaResuelta,
      fechaCierre: this.incidenciaEdit.fechaCierre,

      // Campos calculados (OBLIGATORIOS para backend)
      tiempoAsignacionTexto: this.incidenciaEdit.tiempoAsignacionTexto,
      tiempoDesdeAsignacion: this.incidenciaEdit.tiempoDesdeAsignacion,

      tiempoResolucionTexto: this.incidenciaEdit.tiempoResolucionTexto,
      tiempoResuelta: this.incidenciaEdit.tiempoResuelta,

      tiempoTrabajoActivoTexto: this.incidenciaEdit.tiempoTrabajoActivoTexto,
      tiempoCerrarDias: this.incidenciaEdit.tiempoCerrarDias,

      horasASInfo: this.incidenciaEdit.horasASInfo,
    };

    // 3. Eliminar campos undefined
    Object.keys(incidenciaActualizada).forEach((key) => {
      if (incidenciaActualizada[key] === undefined) {
        delete incidenciaActualizada[key];
      }
    });

    console.log('📤 Enviando al backend:', JSON.stringify(incidenciaActualizada, null, 2));

    // 4. Enviar al backend
    this.incidenciaService.actualizar(this.incidenciaEdit.id!, incidenciaActualizada).subscribe({
      next: (response) => {
        console.log('✅ Respuesta del backend:', response);
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Incidencia actualizada correctamente',
        });
        this.displayDialog = false;
        this.cargarIncidencias();
        this.guardando = false;
      },
      error: (error) => {
        console.error('❌ Error del backend:', error);

        let mensajeError = 'Error al actualizar la incidencia';
        if (error.error) {
          if (error.error.message) {
            mensajeError += `: ${error.error.message}`;
          }
          if (error.error.errors) {
            const errores = Object.values(error.error.errors).join(', ');
            mensajeError = `Errores: ${errores}`;
          }
        }

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: mensajeError,
          life: 8000,
        });
        this.guardando = false;
      },
    });
  }

  // ============ FORMATO DE FECHA HELPER ============

  /**
   * Convierte fecha de datetime-local a formato backend
   */
  private formatearFechaParaBackend(fechaString: string | undefined): string | undefined {
    if (!fechaString) return undefined;

    // datetime-local devuelve: "YYYY-MM-DDTHH:mm"
    // Backend espera: "YYYY-MM-DDTHH:mm:ss" (CON T, no con espacio)
    const fecha = new Date(fechaString);
    if (isNaN(fecha.getTime())) return undefined;

    const pad = (n: number) => n.toString().padStart(2, '0');
    return (
      `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}T` +
      `${pad(fecha.getHours())}:${pad(fecha.getMinutes())}:00`
    );
  }

  /**
   * Cuando cambia una fecha en el formulario
   */
  onFechaChange(): void {
    // Convertir formatos de fecha
    if (this.incidenciaEdit.fechaAsignacion) {
      this.incidenciaEdit.fechaAsignacion = this.formatearFechaParaBackend(
        this.incidenciaEdit.fechaAsignacion,
      );
    }
    if (this.incidenciaEdit.fechaResuelta) {
      this.incidenciaEdit.fechaResuelta = this.formatearFechaParaBackend(
        this.incidenciaEdit.fechaResuelta,
      );
    }
    if (this.incidenciaEdit.fechaCierre) {
      this.incidenciaEdit.fechaCierre = this.formatearFechaParaBackend(
        this.incidenciaEdit.fechaCierre,
      );
    }

    // Actualizar cálculos
    this.actualizarTiemposCalculados();
  }

  // ============ ACCIONES BÁSICAS ============

  nuevaIncidencia(): void {
    console.log('Nueva incidencia clickeado');
    this.router.navigate(['/incidencias/nueva']);
  }

  eliminarIncidencia(id: number): void {
    this.confirmationService.confirm({
      message: '¿Está seguro de eliminar esta incidencia? Esta acción no se puede deshacer.',
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary',
      accept: () => {
        this.incidenciaService.eliminar(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminada',
              detail: 'Incidencia eliminada correctamente',
            });
            this.cargarIncidencias();
          },
          error: (error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudo eliminar la incidencia',
            });
          },
        });
      },
    });
  }

  cerrarIncidencia(id: number): void {
    this.confirmationService.confirm({
      message: '¿Está seguro de cerrar esta incidencia?',
      header: 'Confirmar Cierre',
      icon: 'pi pi-lock',
      acceptLabel: 'Sí, cerrar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.incidenciaService.cerrarIncidencia(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Cerrada',
              detail: 'Incidencia cerrada correctamente',
            });
            this.cargarIncidencias();
          },
        });
      },
    });
  }

  resolverIncidencia(id: number): void {
    this.confirmationService.confirm({
      message: '¿Está seguro de marcar como resuelta esta incidencia?',
      header: 'Confirmar Resolución',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Sí, resolver',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.incidenciaService.resolverIncidencia(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Resuelta',
              detail: 'Incidencia marcada como resuelta',
            });
            this.cargarIncidencias();
          },
        });
      },
    });
  }

  // ============ HELPERS PARA UI ============

  getEstadoSeverity(
    estado: string,
  ): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (estado) {
      case 'ABIERTA':
        return 'danger';
      case 'ASIGNADA':
        return 'warn';
      case 'EN_PROCESO':
        return 'info';
      case 'RESUELTA':
        return 'success';
      case 'CERRADA':
        return 'contrast';
      default:
        return 'secondary';
    }
  }

  getEstadoLabel(estado: string): string {
    switch (estado) {
      case 'ABIERTA':
        return 'Abierta';
      case 'ASIGNADA':
        return 'Asignada';
      case 'EN_PROCESO':
        return 'En Proceso';
      case 'RESUELTA':
        return 'Resuelta';
      case 'CERRADA':
        return 'Cerrada';
      default:
        return estado;
    }
  }

  getPrioridadSeverity(
    prioridad: string,
  ): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (prioridad) {
      case 'ALTA':
        return 'danger';
      case 'MEDIA':
        return 'warn';
      case 'BAJA':
        return 'success';
      default:
        return 'secondary';
    }
  }

  getPrioridadLabel(prioridad: string): string {
    switch (prioridad) {
      case 'ALTA':
        return 'Alta';
      case 'MEDIA':
        return 'Media';
      case 'BAJA':
        return 'Baja';
      default:
        return prioridad;
    }
  }
}
