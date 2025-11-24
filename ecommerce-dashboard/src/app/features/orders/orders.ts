import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OrderService, OrderFilters } from '../../core/services/order.service';
import { Order, OrderStatus } from '../../models';
import { DocumentSnapshot } from 'firebase/firestore';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {
  private orderService = inject(OrderService);
  private router = inject(Router);

  orders = signal<Order[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  
  // Pagination
  lastDoc = signal<DocumentSnapshot | null>(null);
  hasMore = signal(true);
  
  // Filters
  selectedStatus = signal<OrderStatus | ''>('');
  searchTerm = signal('');
  startDate = signal('');
  endDate = signal('');

  // Stats
  stats = signal({
    total: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  });

  ngOnInit() {
    this.loadOrders();
    this.loadStats();
  }

  async loadOrders(loadMore = false) {
    this.loading.set(true);
    this.error.set(null);

    try {
      const filters: OrderFilters = {};
      
      if (this.selectedStatus()) {
        filters.status = this.selectedStatus() as OrderStatus;
      }
      
      if (this.searchTerm()) {
        filters.searchTerm = this.searchTerm();
      }
      
      if (this.startDate()) {
        filters.startDate = new Date(this.startDate());
      }
      
      if (this.endDate()) {
        filters.endDate = new Date(this.endDate());
      }

      const lastDocToUse = loadMore ? this.lastDoc() : null;
      const result = await this.orderService.getOrders(20, filters, lastDocToUse || undefined);

      if (loadMore) {
        this.orders.update(current => [...current, ...result.orders]);
      } else {
        this.orders.set(result.orders);
      }

      this.lastDoc.set(result.lastDoc);
      this.hasMore.set(result.orders.length === 20);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load orders');
    } finally {
      this.loading.set(false);
    }
  }

  async loadStats() {
    try {
      const stats = await this.orderService.getOrderStats();
      this.stats.set(stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  applyFilters() {
    this.lastDoc.set(null);
    this.loadOrders();
  }

  clearFilters() {
    this.selectedStatus.set('');
    this.searchTerm.set('');
    this.startDate.set('');
    this.endDate.set('');
    this.lastDoc.set(null);
    this.loadOrders();
  }

  loadMore() {
    if (!this.loading() && this.hasMore()) {
      this.loadOrders(true);
    }
  }

  viewOrder(orderId: string) {
    this.router.navigate(['/orders', orderId]);
  }

  getStatusColor(status: OrderStatus): string {
    const colors: Record<OrderStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }
}
