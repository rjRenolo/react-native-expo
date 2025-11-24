import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService, DashboardMetrics, RecentOrder, TopProduct } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  private router = inject(Router);
  
  currentUser = this.authService.currentUser;
  
  metrics = signal<DashboardMetrics | null>(null);
  recentOrders = signal<RecentOrder[]>([]);
  topProducts = signal<TopProduct[]>([]);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);
  
  async ngOnInit() {
    await this.loadDashboardData();
  }
  
  async loadDashboardData() {
    try {
      this.isLoading.set(true);
      this.error.set(null);
      
      const [metrics, orders, products] = await Promise.all([
        this.dashboardService.getMetrics(),
        this.dashboardService.getRecentOrders(10),
        this.dashboardService.getTopProducts(5)
      ]);
      
      this.metrics.set(metrics);
      this.recentOrders.set(orders);
      this.topProducts.set(products);
    } catch (err: any) {
      console.error('Error loading dashboard:', err);
      this.error.set('Failed to load dashboard data. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
  
  getStatusClass(status: string): string {
    return this.dashboardService.getStatusClass(status);
  }
  
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  }
  
  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-CA', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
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
