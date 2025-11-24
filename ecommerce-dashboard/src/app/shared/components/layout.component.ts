import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-screen bg-gray-100">
      <!-- Sidebar -->
      <aside [class]="'fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 transform transition-transform duration-300 ' + (sidebarOpen() ? 'translate-x-0' : '-translate-x-full') + ' lg:translate-x-0'">
        <div class="flex items-center justify-between h-16 px-6 bg-gray-800">
          <h1 class="text-xl font-bold text-white">Ecommerce Admin</h1>
          <button (click)="toggleSidebar()" class="lg:hidden text-white">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav class="px-4 py-6 space-y-2">
          <!-- Dashboard -->
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-blue-600 text-white"
            [routerLinkActiveOptions]="{exact: false}"
            class="flex items-center px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </a>

          <!-- Products -->
          @if (canManageProducts()) {
            <div class="space-y-1">
              <button
                type="button"
                (click)="toggleProducts()"
                class="flex items-center justify-between w-full px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors text-left">
                <div class="flex items-center">
                  <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Products
                </div>
                <svg 
                  [style.transform]="productsExpanded() ? 'rotate(180deg)' : 'rotate(0deg)'"
                  class="w-4 h-4 transition-transform duration-200"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <div [hidden]="!productsExpanded()" class="ml-8 space-y-1">
                <a
                  routerLink="/products"
                  routerLinkActive="bg-blue-600 text-white"
                  [routerLinkActiveOptions]="{exact: true}"
                  class="flex items-center px-4 py-2 text-sm text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
                  All Products
                </a>
                <a
                  routerLink="/categories"
                  routerLinkActive="bg-blue-600 text-white"
                  [routerLinkActiveOptions]="{exact: false}"
                  class="flex items-center px-4 py-2 text-sm text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
                  Categories
                </a>
              </div>
            </div>
          }

          <!-- Orders -->
          @if (canManageOrders()) {
            <a
              routerLink="/orders"
              routerLinkActive="bg-blue-600 text-white"
              [routerLinkActiveOptions]="{exact: false}"
              class="flex items-center px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Orders
            </a>
          }

          <!-- Inventory -->
          @if (canManageProducts()) {
            <a
              routerLink="/inventory"
              routerLinkActive="bg-blue-600 text-white"
              [routerLinkActiveOptions]="{exact: false}"
              class="flex items-center px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Inventory
            </a>
          }

          <!-- Users -->
          @if (isAdmin()) {
            <div class="space-y-1">
              <button
                type="button"
                (click)="toggleUsers()"
                class="flex items-center justify-between w-full px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors text-left">
                <div class="flex items-center">
                  <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Users
                </div>
                <svg 
                  [style.transform]="usersExpanded() ? 'rotate(180deg)' : 'rotate(0deg)'"
                  class="w-4 h-4 transition-transform duration-200"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <div [hidden]="!usersExpanded()" class="ml-8 space-y-1">
                <a
                  routerLink="/users"
                  routerLinkActive="bg-blue-600 text-white"
                  [routerLinkActiveOptions]="{exact: true}"
                  class="flex items-center px-4 py-2 text-sm text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
                  Customers
                </a>
                <a
                  routerLink="/admin-users"
                  routerLinkActive="bg-blue-600 text-white"
                  [routerLinkActiveOptions]="{exact: false}"
                  class="flex items-center px-4 py-2 text-sm text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
                  Admin Users
                </a>
              </div>
            </div>
          }

          <!-- Support -->
          <a
            routerLink="/support"
            routerLinkActive="bg-blue-600 text-white"
            [routerLinkActiveOptions]="{exact: false}"
            class="flex items-center px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Support
          </a>

          <!-- Analytics -->
          <a
            routerLink="/analytics"
            routerLinkActive="bg-blue-600 text-white"
            [routerLinkActiveOptions]="{exact: false}"
            class="flex items-center px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors">
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Analytics
          </a>
        </nav>

        <!-- User Info & Logout -->
        <div class="absolute bottom-0 left-0 right-0 p-4 bg-gray-800 border-t border-gray-700">
          @if (currentUser()) {
            <div class="flex items-center justify-between">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-white truncate">{{ currentUser()?.email }}</p>
                <p class="text-xs text-gray-400 capitalize">{{ currentUser()?.role?.replace('_', ' ') }}</p>
              </div>
              <button
                (click)="logout()"
                class="ml-3 text-gray-400 hover:text-white transition-colors"
                title="Logout">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          }
        </div>
      </aside>

      <!-- Main Content -->
      <div class="lg:ml-64">
        <!-- Top Bar -->
        <header class="bg-white shadow-sm h-16 flex items-center justify-between px-6">
          <button
            (click)="toggleSidebar()"
            class="lg:hidden text-gray-600 hover:text-gray-900">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div class="flex-1"></div>

          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-600">{{ getCurrentTime() }}</span>
          </div>
        </header>

        <!-- Page Content -->
        <main class="min-h-[calc(100vh-4rem)]">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Mobile Overlay -->
      @if (sidebarOpen()) {
        <div
          (click)="toggleSidebar()"
          class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden">
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .rotate-180 {
      transform: rotate(180deg);
    }
  `]
})
export class LayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;
  sidebarOpen = signal<boolean>(false);
  productsExpanded = signal<boolean>(false);
  usersExpanded = signal<boolean>(false);

  toggleSidebar() {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  toggleProducts() {
    this.productsExpanded.set(!this.productsExpanded());
  }

  toggleUsers() {
    this.usersExpanded.set(!this.usersExpanded());
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  canManageProducts(): boolean {
    return this.authService.isProductManager();
  }

  canManageOrders(): boolean {
    return this.authService.isOrderManager();
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  async logout() {
    try {
      await this.authService.signOut();
      this.router.navigate(['/auth/login']);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }
}
