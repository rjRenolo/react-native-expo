import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { User } from '../../models';

@Component({
  selector: 'app-admin-users',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.html',
  standalone: true
})
export class AdminUsersComponent {
  private userService = inject(UserService);

  admins = signal<User[]>([]);
  loading = signal(false);
  error = signal('');
  success = signal('');
  
  // Add admin modal
  showAddModal = signal(false);
  newAdminEmail = '';
  newAdminPassword = '';
  newAdminName = '';
  newAdminRole: 'admin' | 'product_manager' | 'order_manager' = 'product_manager';

  ngOnInit() {
    this.loadAdmins();
  }

  async loadAdmins() {
    this.loading.set(true);
    this.error.set('');
    
    try {
      const admins = await this.userService.getAdminUsers();
      this.admins.set(admins);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load admin users');
    } finally {
      this.loading.set(false);
    }
  }

  openAddModal() {
    this.showAddModal.set(true);
    this.newAdminEmail = '';
    this.newAdminPassword = '';
    this.newAdminName = '';
    this.newAdminRole = 'product_manager';
  }

  closeAddModal() {
    this.showAddModal.set(false);
  }

  async createAdmin() {
    if (!this.newAdminEmail || !this.newAdminPassword || !this.newAdminName) {
      this.error.set('Please fill in all fields');
      return;
    }

    if (this.newAdminPassword.length < 6) {
      this.error.set('Password must be at least 6 characters');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    
    try {
      await this.userService.createAdminUser(
        this.newAdminEmail,
        this.newAdminPassword,
        this.newAdminName,
        this.newAdminRole
      );
      
      this.success.set('Admin user created successfully');
      this.closeAddModal();
      await this.loadAdmins();
      
      setTimeout(() => this.success.set(''), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to create admin user');
    } finally {
      this.loading.set(false);
    }
  }

  async updateRole(user: User, newRole: string) {
    if (user.role === newRole) return;
    
    const confirmMessage = `Are you sure you want to change ${user.displayName || user.email}'s role to ${newRole}?`;
    if (!confirm(confirmMessage)) return;
    
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    
    try {
      await this.userService.updateUser(user.uid, { role: newRole });
      
      this.admins.update(admins =>
        admins.map(a => a.uid === user.uid ? { ...a, role: newRole as any } : a)
      );
      
      this.success.set('Role updated successfully');
      setTimeout(() => this.success.set(''), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update role');
    } finally {
      this.loading.set(false);
    }
  }

  async toggleStatus(user: User) {
    const confirmMessage = user.isActive
      ? `Are you sure you want to deactivate ${user.displayName || user.email}?`
      : `Are you sure you want to activate ${user.displayName || user.email}?`;
    
    if (!confirm(confirmMessage)) return;
    
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    
    try {
      await this.userService.toggleUserStatus(user.uid, !user.isActive);
      
      this.admins.update(admins =>
        admins.map(a => a.uid === user.uid ? { ...a, isActive: !a.isActive } : a)
      );
      
      this.success.set(`Admin ${user.isActive ? 'deactivated' : 'activated'} successfully`);
      setTimeout(() => this.success.set(''), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update status');
    } finally {
      this.loading.set(false);
    }
  }

  getRoleBadgeClass(role: string): string {
    const colors: Record<string, string> = {
      'admin': 'bg-purple-100 text-purple-800',
      'product_manager': 'bg-blue-100 text-blue-800',
      'order_manager': 'bg-green-100 text-green-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  }

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      'admin': 'Admin',
      'product_manager': 'Product Manager',
      'order_manager': 'Order Manager'
    };
    return labels[role] || role;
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
