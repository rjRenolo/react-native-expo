import { Component, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SupportService, SupportTicket, Message } from './support.service';
import { AuthService } from '../../core/services/auth.service';
import { Unsubscribe } from 'firebase/firestore';

@Component({
  selector: 'app-support-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './support-chat.component.html',
  styleUrls: ['./support-chat.component.css']
})
export class SupportChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  
  ticket: SupportTicket | null = null;
  ticketId: string = '';
  newMessage: string = '';
  sending: boolean = false;
  loading: boolean = true;
  adminName: string = '';
  adminId: string = '';
  private unsubscribe: Unsubscribe | null = null;
  private shouldScroll = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private supportService: SupportService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Get ticket ID from route
    this.ticketId = this.route.snapshot.params['id'];
    
    // Get current admin info
    const currentUser = this.authService.currentUser();
    this.adminId = currentUser?.uid || '';
    this.adminName = currentUser?.email?.split('@')[0] || 'Admin';

    // Listen to ticket updates
    this.unsubscribe = this.supportService.listenToTicket(this.ticketId, (ticket) => {
      if (ticket) {
        this.ticket = ticket;
        this.loading = false;
        this.shouldScroll = true;

        // Mark as read by admin
        if (ticket.unreadByAdmin) {
          this.supportService.markAsReadByAdmin(this.ticketId);
        }
      } else {
        // Ticket not found
        alert('Ticket not found');
        this.router.navigate(['/support']);
      }
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  ngOnDestroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  scrollToBottom() {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  async sendMessage() {
    if (!this.newMessage.trim() || this.sending) return;

    const messageText = this.newMessage.trim();
    this.newMessage = '';
    this.sending = true;

    try {
      await this.supportService.sendAdminMessage(
        this.ticketId,
        this.adminId,
        this.adminName,
        messageText
      );
      this.shouldScroll = true;
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
      this.newMessage = messageText; // Restore message
    } finally {
      this.sending = false;
    }
  }

  onEnterKey(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  async updateStatus(status: 'open' | 'in_progress' | 'resolved') {
    if (!confirm(`Are you sure you want to mark this ticket as ${status.replace('_', ' ')}?`)) {
      return;
    }

    try {
      await this.supportService.updateTicketStatus(this.ticketId, status);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    }
  }

  async assignToMe() {
    try {
      await this.supportService.assignTicket(this.ticketId, this.adminId);
    } catch (error) {
      console.error('Error assigning ticket:', error);
      alert('Failed to assign ticket. Please try again.');
    }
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

  formatTimestamp(timestamp: any): string {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  goBack() {
    this.router.navigate(['/support']);
  }
}
