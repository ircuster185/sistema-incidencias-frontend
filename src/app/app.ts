import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, ToastModule, ConfirmDialogModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <app-navbar></app-navbar>
      <main class="min-h-[calc(100vh-64px)]">
        <router-outlet></router-outlet>
      </main>
      <p-toast position="top-right"></p-toast>
      <p-confirmDialog></p-confirmDialog>
    </div>
  `,
})
export class AppComponent {
  title = 'Sistema de Incidencias';
}
