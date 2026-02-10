import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';
import { IncidenciaService } from '../../services/incidencia.service';
import { Incidencia } from '../../models/incidencia.model';

@Component({
  selector: 'app-incidencia-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    ButtonModule,
    CardModule,
    ToastModule,
    DividerModule
  ],
  templateUrl: './incidencia-form.component.html',
  styleUrls: ['./incidencia-form.component.css'],
  providers: [MessageService]
})
export class IncidenciaFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  incidenciaId?: number;
  loading = false;
  
  // Variables para mostrar cálculos
  tiempoParaAsignar: string = '';
  tiempoResuelta: string = '';
  slaCumplido?: boolean;
  estadoSLA: string = '';

  estados = [
    { label: 'Abierta', value: 'ABIERTA' },
    { label: 'Asignada', value: 'ASIGNADA' },
    { label: 'En Progreso', value: 'EN_PROGRESO' },
    { label: 'Resuelta', value: 'RESUELTA' },
    { label: 'Cerrada', value: 'CERRADA' }
  ];

  prioridades = [
    { label: 'Alta', value: 'ALTA' },
    { label: 'Media', value: 'MEDIA' },
    { label: 'Baja', value: 'BAJA' }
  ];

  departamentos = [
    'Contabilidad', 'Cartera', 'Ventas', 'Sistemas', 'Bodega', 
    'Talento Humano', 'Logística', 'RRHH', 'RedPulse', 'IMMEVi', 'Técnico'
  ];

  responsables = [
    'Adrian Castillo', 'Raquel Illescas', 'Juan Monsalve'
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private incidenciaService: IncidenciaService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.initForm();
    
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.incidenciaId = +params['id'];
        this.cargarIncidencia(this.incidenciaId);
      } else {
        this.isEditMode = false;
      }
    });
  }

  initForm(): void {
    const now = new Date();
    // Formatear la fecha actual para datetime-local
    const formattedDate = this.formatDateForInput(now.toISOString());

    this.form = this.fb.group({
      fechaCreacion: [formattedDate, Validators.required],
      usuario: ['', Validators.required],
      departamento: ['', Validators.required],
      descripcion: ['', [Validators.required, Validators.maxLength(500)]],
      numeroCasoASInfo: [''],
      estado: ['ABIERTA', Validators.required],
      prioridad: ['MEDIA', Validators.required],
      fechaAsignacion: [''],
      fechaResuelta: [''],
      responsable: ['', Validators.required],
      fechaCierre: [''],
      comentarios: ['', Validators.maxLength(1000)],
      adjuntoUrl: ['']
    });

    // Escuchar cambios en las fechas para calcular tiempos (solo en modo edición)
    if (this.isEditMode) {
      this.form.get('fechaAsignacion')?.valueChanges.subscribe(() => this.calcularTiempos());
      this.form.get('fechaResuelta')?.valueChanges.subscribe(() => this.calcularTiempos());
      this.form.get('fechaCierre')?.valueChanges.subscribe(() => this.calcularTiempos());
      this.form.get('prioridad')?.valueChanges.subscribe(() => this.calcularSLA());
    }
  }

  // Función auxiliar para formatear números con cero a la izquierda
  private padZero(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  // Formatear fecha para input datetime-local (mantiene hora local)
  formatDateForInput(dateString: string | undefined): string {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      console.warn('Fecha inválida para input:', dateString);
      return '';
    }
    
    // Obtener componentes de fecha en hora local
    const year = date.getFullYear();
    const month = this.padZero(date.getMonth() + 1);
    const day = this.padZero(date.getDate());
    const hours = this.padZero(date.getHours());
    const minutes = this.padZero(date.getMinutes());
    const seconds = this.padZero(date.getSeconds());
    
    // Input datetime-local acepta: YYYY-MM-DDTHH:mm:ss o YYYY-MM-DDTHH:mm
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error('Error formateando fecha para input:', error);
    return '';
  }
}

  // Formatear fecha para el backend (mantiene hora local)
  formatDateForBackend(dateString: string): string | undefined {
  if (!dateString) return undefined;
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      console.warn('Fecha inválida:', dateString);
      return undefined;
    }
    
    // Obtener componentes de fecha en hora local
    const year = date.getFullYear();
    const month = this.padZero(date.getMonth() + 1);
    const day = this.padZero(date.getDate());
    const hours = this.padZero(date.getHours());
    const minutes = this.padZero(date.getMinutes());
    const seconds = this.padZero(date.getSeconds());
    
    // FORMATO CORRECTO: YYYY-MM-DDTHH:mm:ss
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error('Error formateando fecha para backend:', error);
    return undefined;
  }
}

  calcularTiempos(): void {
    const fechaCreacion = this.form.get('fechaCreacion')?.value;
    const fechaAsignacion = this.form.get('fechaAsignacion')?.value;
    const fechaResuelta = this.form.get('fechaResuelta')?.value;
    const fechaCierre = this.form.get('fechaCierre')?.value;

    if (fechaCreacion && fechaAsignacion) {
      const tiempo = this.calcularDiferenciaHoras(fechaCreacion, fechaAsignacion);
      this.tiempoParaAsignar = tiempo + ' horas';
    } else {
      this.tiempoParaAsignar = 'N/A';
    }

    if (fechaCreacion && fechaResuelta) {
      const tiempo = this.calcularDiferenciaHoras(fechaCreacion, fechaResuelta);
      this.tiempoResuelta = tiempo + ' horas';
      this.calcularSLA();
    } else {
      this.tiempoResuelta = 'N/A';
    }
  }

  calcularSLA(): void {
    const tiempoResueltaHoras = this.tiempoResuelta ? parseFloat(this.tiempoResuelta) : null;
    const prioridad = this.form.get('prioridad')?.value;

    if (tiempoResueltaHoras && prioridad) {
      let horasSLA = 0;
      switch(prioridad) {
        case 'ALTA': horasSLA = 16; break;
        case 'MEDIA': horasSLA = 54; break;
        case 'BAJA': horasSLA = 96; break;
      }

      this.slaCumplido = tiempoResueltaHoras <= horasSLA;
      const diferencia = Math.abs(horasSLA - tiempoResueltaHoras);
      
      if (this.slaCumplido) {
        this.estadoSLA = `CUMPLIDO (+${diferencia.toFixed(1)}h)`;
      } else {
        this.estadoSLA = `EXCEDIDO (${diferencia.toFixed(1)}h)`;
      }
    } else {
      this.slaCumplido = undefined;
      this.estadoSLA = 'N/A';
    }
  }

  calcularDiferenciaHoras(fechaInicio: string, fechaFin: string): number {
    const inicio = new Date(fechaInicio).getTime();
    const fin = new Date(fechaFin).getTime();
    const diferenciaMs = fin - inicio;
    return diferenciaMs / (1000 * 60 * 60); // Convertir a horas
  }

  cargarIncidencia(id: number): void {
    this.loading = true;
    this.incidenciaService.obtenerPorId(id).subscribe({
      next: (incidencia) => {
        this.form.patchValue({
          fechaCreacion: this.formatDateForInput(incidencia.fechaCreacion),
          usuario: incidencia.usuario,
          departamento: incidencia.departamento,
          descripcion: incidencia.descripcion,
          numeroCasoASInfo: incidencia.numeroCasoASInfo,
          estado: incidencia.estado,
          prioridad: incidencia.prioridad,
          fechaAsignacion: this.formatDateForInput(incidencia.fechaAsignacion),
          fechaResuelta: this.formatDateForInput(incidencia.fechaResuelta),
          responsable: incidencia.responsable,
          fechaCierre: this.formatDateForInput(incidencia.fechaCierre),

        });

        // Calcular tiempos iniciales
        this.calcularTiempos();
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar la incidencia'
        });
        this.loading = false;
        this.router.navigate(['/incidencias']);
      }
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.marcarCamposComoTocados();
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Por favor complete todos los campos requeridos'
      });
      return;
    }

    this.loading = true;
    const incidencia: Incidencia = this.form.value;

    // Formatear fechas para el backend manteniendo la hora local
    incidencia.fechaCreacion = this.formatDateForBackend(incidencia.fechaCreacion)!;
    incidencia.fechaAsignacion = incidencia.fechaAsignacion ? this.formatDateForBackend(incidencia.fechaAsignacion) : undefined;
    incidencia.fechaResuelta = incidencia.fechaResuelta ? this.formatDateForBackend(incidencia.fechaResuelta) : undefined;
    incidencia.fechaCierre = incidencia.fechaCierre ? this.formatDateForBackend(incidencia.fechaCierre) : undefined;

    if (this.isEditMode && this.incidenciaId) {
      this.incidenciaService.actualizar(this.incidenciaId, incidencia).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Incidencia actualizada correctamente'
          });
          this.router.navigate(['/incidencias']);
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al actualizar la incidencia'
          });
          this.loading = false;
        }
      });
    } else {
      this.incidenciaService.crear(incidencia).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Incidencia creada correctamente'
          });
          this.router.navigate(['/incidencias']);
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al crear la incidencia'
          });
          this.loading = false;
        }
      });
    }
  }

  marcarCamposComoTocados(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }
}