import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SupportService, SupportTicket } from './support.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.css']
})
export class SupportComponent implements OnInit, OnDestroy {
  tickets: SupportTicket[] = [];
  filteredTickets: SupportTicket[] = [];
  filter: 'all' | 'open' | 'in_progress' | 'resolved' | 'unassigned' = 'all';
  loading = true;
  unreadCount = 0;
  currentAdminId: string = '';

  constructor(
    private supportService: SupportService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Get current admin ID
    const currentUser = this.authService.currentUser();
    this.currentAdminId = currentUser?.uid || '';

    // Listen to all tickets
    this.supportService.listenToAllTickets();

    // Subscribe to tickets
    this.supportService.tickets$.subscribe(tickets => {
      this.tickets = tickets;
      this.applyFilter();
      this.unreadCount = this.supportService.getUnreadCount(tickets);
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.supportService.unsubscribeFromTickets();
  }

  applyFilter() {
    switch (this.filter) {
      case 'all':
        this.filteredTickets = this.tickets;
        break;
      case 'open':
        this.filteredTickets = this.tickets.filter(t => t.status === 'open');
        break;
      case 'in_progress':
        this.filteredTickets = this.tickets.filter(t => t.status === 'in_progress');
        break;
      case 'resolved':
        this.filteredTickets = this.tickets.filter(t => t.status === 'resolved');
        break;
      case 'unassigned':
        this.filteredTickets = this.tickets.filter(t => !t.assignedTo);
        break;
    }
  }

  setFilter(filter: 'all' | 'open' | 'in_progress' | 'resolved' | 'unassigned') {
    this.filter = filter;
    this.applyFilter();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'open':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'open':
        return 'Open';
      case 'in_progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      default:
        return status;
    }
  }

  formatDate(timestamp: any): string {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  }

  getLastMessage(ticket: SupportTicket): string {
    if (!ticket.messages || ticket.messages.length === 0) return 'No messages';
    const lastMsg = ticket.messages[ticket.messages.length - 1];
    return lastMsg.message.length > 100 ? lastMsg.message.substring(0, 100) + '...' : lastMsg.message;
  }

  viewTicket(ticket: SupportTicket) {
    this.router.navigate(['/support', ticket.id]);
  }

  getFilterCount(filter: string): number {
    switch (filter) {
      case 'all':
        return this.tickets.length;
      case 'open':
        return this.tickets.filter(t => t.status === 'open').length;
      case 'in_progress':
        return this.tickets.filter(t => t.status === 'in_progress').length;
      case 'resolved':
        return this.tickets.filter(t => t.status === 'resolved').length;
      case 'unassigned':
        return this.tickets.filter(t => !t.assignedTo).length;
      default:
        return 0;
    }
  }
}
