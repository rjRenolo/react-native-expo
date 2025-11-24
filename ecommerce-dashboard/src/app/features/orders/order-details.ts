import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { Order, OrderStatus } from '../../models';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-details.html'
})
export class OrderDetails implements OnInit {
  private orderService = inject(OrderService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  order = signal<Order | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  // Status update
  showStatusModal = signal(false);
  newStatus = signal<OrderStatus>('processing');
  trackingNumber = signal('');

  // Cancel order
  showCancelModal = signal(false);
  cancelReason = signal('');

  ngOnInit() {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.loadOrder(orderId);
    }
  }

  async loadOrder(orderId: string) {
    this.loading.set(true);
    this.error.set(null);

    try {
      const order = await this.orderService.getOrder(orderId);
      if (order) {
        this.order.set(order);
      } else {
        this.error.set('Order not found');
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load order');
    } finally {
      this.loading.set(false);
    }
  }

  openStatusModal() {
    const currentStatus = this.order()?.status;
    if (currentStatus === 'pending') {
      this.newStatus.set('processing');
    } else if (currentStatus === 'processing') {
      this.newStatus.set('shipped');
    } else if (currentStatus === 'shipped') {
      this.newStatus.set('delivered');
    }
    this.showStatusModal.set(true);
  }

  async updateStatus() {
    const order = this.order();
    if (!order) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      const user = this.authService.currentUser();
      if (!user) throw new Error('Not authenticated');

      await this.orderService.updateOrderStatus(
        order.id,
        this.newStatus(),
        user.uid,
        this.trackingNumber() || undefined
      );

      this.success.set('Order status updated successfully');
      this.showStatusModal.set(false);
      await this.loadOrder(order.id);

      setTimeout(() => this.success.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update order status');
    } finally {
      this.loading.set(false);
    }
  }

  openCancelModal() {
    this.showCancelModal.set(true);
  }

  async cancelOrder() {
    const order = this.order();
    if (!order || !this.cancelReason().trim()) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      const user = this.authService.currentUser();
      if (!user) throw new Error('Not authenticated');

      await this.orderService.cancelOrder(order.id, this.cancelReason(), user.uid);

      this.success.set('Order cancelled successfully');
      this.showCancelModal.set(false);
      await this.loadOrder(order.id);

      setTimeout(() => this.success.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to cancel order');
    } finally {
      this.loading.set(false);
    }
  }

  canUpdateStatus(): boolean {
    const status = this.order()?.status;
    return status === 'pending' || status === 'processing' || status === 'shipped';
  }

  canCancelOrder(): boolean {
    const status = this.order()?.status;
    return status === 'pending' || status === 'processing';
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

  goBack() {
    this.router.navigate(['/orders']);
  }
}
