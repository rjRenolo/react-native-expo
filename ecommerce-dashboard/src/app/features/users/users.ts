import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService, UserFilters, UserStats } from '../../core/services/user.service';
import { User } from '../../models';

@Component({
  selector: 'app-users',
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users {
  private userService = inject(UserService);
  private router = inject(Router);

  // State
  users = signal<User[]>([]);
  loading = signal(false);
  error = signal('');
  lastDoc = signal<any>(null);
  hasMore = signal(true);
  
  // Stats
  stats = signal<UserStats>({
    totalCustomers: 0,
    activeCustomers: 0,
    suspendedCustomers: 0,
    totalAdmins: 0,
    newCustomersThisMonth: 0
  });
  
  // Filters
  selectedStatus = signal<'' | 'active' | 'suspended'>('');
  searchTerm = signal('');
  startDate = signal('');
  endDate = signal('');

  ngOnInit() {
    this.loadCustomers();
    this.loadStats();
  }

  async loadCustomers(loadMore: boolean = false) {
    if (this.loading()) return;
    
    this.loading.set(true);
    this.error.set('');
    
    try {
      const filters: UserFilters = {
        role: 'customer',
        searchTerm: this.searchTerm() || undefined,
        startDate: this.startDate() || undefined,
        endDate: this.endDate() || undefined
      };
      
      if (this.selectedStatus() === 'active') {
        filters.isActive = true;
      } else if (this.selectedStatus() === 'suspended') {
        filters.isActive = false;
      }
      
      const { users, lastDoc } = await this.userService.getUsers(
        20,
        filters,
        loadMore ? this.lastDoc() : undefined
      );
      
      if (loadMore) {
        this.users.update(current => [...current, ...users]);
      } else {
        this.users.set(users);
      }
      
      this.lastDoc.set(lastDoc);
      this.hasMore.set(users.length === 20);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load customers');
    } finally {
      this.loading.set(false);
    }
  }

  async loadStats() {
    try {
      const stats = await this.userService.getUserStats();
      this.stats.set(stats);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  }

  applyFilters() {
    this.lastDoc.set(null);
    this.loadCustomers();
  }

  clearFilters() {
    this.selectedStatus.set('');
    this.searchTerm.set('');
    this.startDate.set('');
    this.endDate.set('');
    this.lastDoc.set(null);
    this.loadCustomers();
  }

  loadMore() {
    if (!this.loading() && this.hasMore()) {
      this.loadCustomers(true);
    }
  }

  viewCustomer(userId: string) {
    this.router.navigate(['/users', userId]);
  }

  async toggleUserStatus(user: User) {
    if (this.loading()) return;
    
    const confirmMessage = user.isActive 
      ? `Are you sure you want to suspend ${user.displayName || user.email}?`
      : `Are you sure you want to activate ${user.displayName || user.email}?`;
    
    if (!confirm(confirmMessage)) return;
    
    this.loading.set(true);
    this.error.set('');
    
    try {
      await this.userService.toggleUserStatus(user.uid, !user.isActive);
      
      // Update user in list
      this.users.update(users => 
        users.map(u => u.uid === user.uid ? { ...u, isActive: !u.isActive } : u)
      );
      
      // Reload stats
      await this.loadStats();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update user status');
    } finally {
      this.loading.set(false);
    }
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }
}
