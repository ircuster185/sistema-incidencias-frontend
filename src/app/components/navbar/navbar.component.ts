import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    AvatarModule,
    ButtonModule,
    BadgeModule,
    TooltipModule
  ],
  template: `
    <nav class="bg-white shadow-lg border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <!-- Logo y marca -->
          <div class="flex items-center">
            <div class="flex-shrink-0 flex items-center">
              <div class="h-10 w-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <i class="pi pi-wrench text-white text-xl"></i>
              </div>
              <div class="ml-3">
                <h1 class="text-xl font-bold text-gray-900">Incidencias Pro</h1>
                <p class="text-xs text-gray-500">Sistema de Gestión</p>
              </div>
            </div>
          </div>

          <!-- Menú de navegación -->
          <div class="hidden md:flex items-center space-x-1">
            <a [routerLink]="['/']" 
               routerLinkActive="bg-primary-50 text-primary-700"
               [routerLinkActiveOptions]="{exact: true}"
               class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200">
              <i class="pi pi-chart-bar mr-2"></i>
              Dashboard
            </a>
            
            <a [routerLink]="['/incidencias']" 
               routerLinkActive="bg-primary-50 text-primary-700"
               class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200">
              <i class="pi pi-list mr-2"></i>
              Incidencias
            </a>
            
            <button pButton 
                    pRipple
                    [routerLink]="['/incidencias/nueva']"
                    icon="pi pi-plus" 
                    label="Nueva"
                    severity="primary"
                    size="small"
                    class="ml-2"></button>
          </div>

          <!-- Perfil usuario -->
          <div class="flex items-center">
            <div class="flex items-center space-x-4">
              <button pButton 
                      pRipple
                      icon="pi pi-bell" 
                      severity="secondary" 
                      size="small"
                      [text]="true"
                      [rounded]="true"
                      pTooltip="Notificaciones" 
                      tooltipPosition="bottom">
                <p-badge value="3" severity="danger"></p-badge>
              </button>
              
              <div class="flex items-center space-x-3">
                <div class="text-right hidden md:block">
                  <p class="text-sm font-medium text-gray-900">Adrian Castillo</p>
                  <p class="text-xs text-gray-500">Administrador</p>
                </div>
                <p-avatar icon="pi pi-user" 
                         styleClass="bg-gradient-to-br from-primary-100 to-primary-200 text-primary-700 border-2 border-white shadow"
                         size="large"
                         shape="circle"></p-avatar>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent { }