import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { UserService, CustomerDetails } from '../../core/services/user.service';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../models';

@Component({
  selector: 'app-customer-details',
  imports: [CommonModule],
  templateUrl: './customer-details.html',
  standalone: true
})
export class CustomerDetailsComponent {
  private userService = inject(UserService);
  private orderService = inject(OrderService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  customer = signal<CustomerDetails | null>(null);
  orders = signal<Order[]>([]);
  loading = signal(false);
  error = signal('');
  success = signal('');

  ngOnInit() {
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.loadCustomer(userId);
      this.loadOrders(userId);
    }
  }

  async loadCustomer(userId: string) {
    this.loading.set(true);
    this.error.set('');
    
    try {
      const customer = await this.userService.getUser(userId);
      if (customer) {
        this.customer.set(customer);
      } else {
        this.error.set('Customer not found');
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load customer');
    } finally {
      this.loading.set(false);
    }
  }

  async loadOrders(userId: string) {
    try {
      const { orders } = await this.orderService.getOrders(10, { searchTerm: userId });
      this.orders.set(orders);
    } catch (err) {
      console.error('Failed to load orders:', err);
    }
  }

  async toggleStatus() {
    const customer = this.customer();
    if (!customer) return;
    
    const confirmMessage = customer.isActive
      ? `Are you sure you want to suspend ${customer.displayName || customer.email}?`
      : `Are you sure you want to activate ${customer.displayName || customer.email}?`;
    
    if (!confirm(confirmMessage)) return;
    
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    
    try {
      await this.userService.toggleUserStatus(customer.uid, !customer.isActive);
      this.customer.update(c => c ? { ...c, isActive: !c.isActive } : null);
      this.success.set(`Customer ${customer.isActive ? 'suspended' : 'activated'} successfully`);
      
      setTimeout(() => this.success.set(''), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update customer status');
    } finally {
      this.loading.set(false);
    }
  }

  viewOrder(orderId: string) {
    this.router.navigate(['/orders', orderId]);
  }

  goBack() {
    this.router.navigate(['/users']);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'processing': 'bg-blue-100 text-blue-800',
      'shipped': 'bg-purple-100 text-purple-800',
      'delivered': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }
}
