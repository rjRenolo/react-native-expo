import { Injectable } from '@angular/core';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  Timestamp,
  where,
  Unsubscribe
} from 'firebase/firestore';
import { FirebaseService } from '../../core/services/firebase.service';
import { Observable, BehaviorSubject } from 'rxjs';
import { sendSupportMessageNotification } from '../../utils/pushNotifications';

export interface Message {
  senderId: string;
  senderName: string;
  senderType: 'customer' | 'admin';
  message: string;
  timestamp: any;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved';
  assignedTo: string | null;
  messages: Message[];
  lastMessageAt: any;
  unreadByUser: boolean;
  unreadByAdmin: boolean;
  createdAt: any;
  updatedAt: any;
  orderId?: string;
  orderNumber?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SupportService {
  private ticketsSubject = new BehaviorSubject<SupportTicket[]>([]);
  public tickets$ = this.ticketsSubject.asObservable();
  private unsubscribe: Unsubscribe | null = null;
  private db;

  constructor(private firebaseService: FirebaseService) {
    this.db = this.firebaseService.getFirestore();
  }

  // Listen to all support tickets in real-time
  listenToAllTickets() {
    const q = query(
      collection(this.db, 'supportMessages'),
      orderBy('lastMessageAt', 'desc')
    );

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      const tickets: SupportTicket[] = [];
      snapshot.forEach((doc) => {
        tickets.push({ id: doc.id, ...doc.data() } as SupportTicket);
      });
      this.ticketsSubject.next(tickets);
    }, (error) => {
      console.error('Error listening to tickets:', error);
    });
  }

  // Listen to unassigned tickets
  listenToUnassignedTickets() {
    const q = query(
      collection(this.db, 'supportMessages'),
      where('assignedTo', '==', null),
      orderBy('lastMessageAt', 'desc')
    );

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      const tickets: SupportTicket[] = [];
      snapshot.forEach((doc) => {
        tickets.push({ id: doc.id, ...doc.data() } as SupportTicket);
      });
      this.ticketsSubject.next(tickets);
    }, (error) => {
      console.error('Error listening to unassigned tickets:', error);
    });
  }

  // Listen to tickets assigned to a specific admin
  listenToAssignedTickets(adminId: string) {
    const q = query(
      collection(this.db, 'supportMessages'),
      where('assignedTo', '==', adminId),
      orderBy('lastMessageAt', 'desc')
    );

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      const tickets: SupportTicket[] = [];
      snapshot.forEach((doc) => {
        tickets.push({ id: doc.id, ...doc.data() } as SupportTicket);
      });
      this.ticketsSubject.next(tickets);
    }, (error) => {
      console.error('Error listening to assigned tickets:', error);
    });
  }

  // Listen to a specific ticket in real-time
  listenToTicket(ticketId: string, callback: (ticket: SupportTicket | null) => void): Unsubscribe {
    const ticketRef = doc(this.db, 'supportMessages', ticketId);

    return onSnapshot(ticketRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() } as SupportTicket);
      } else {
        callback(null);
      }
    }, (error) => {
      console.error('Error listening to ticket:', error);
    });
  }

  // Send a message as admin
  async sendAdminMessage(ticketId: string, adminId: string, adminName: string, message: string) {
    try {
      const ticketRef = doc(this.db, 'supportMessages', ticketId);
      
      // Get ticket data to access userId
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) {
        throw new Error('Ticket not found');
      }
      const ticketData = ticketSnap.data() as SupportTicket;
      
      await updateDoc(ticketRef, {
        messages: arrayUnion({
          senderId: adminId,
          senderName: adminName,
          senderType: 'admin',
          message: message,
          timestamp: new Date()
        }),
        lastMessageAt: Timestamp.now(),
        unreadByAdmin: false,
        unreadByUser: true,
        updatedAt: Timestamp.now()
      });

      // Send push notification to customer
      await this.sendPushNotificationToUser(ticketData.userId, ticketId, adminName, message);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Update ticket status
  async updateTicketStatus(ticketId: string, status: 'open' | 'in_progress' | 'resolved') {
    try {
      const ticketRef = doc(this.db, 'supportMessages', ticketId);
      
      await updateDoc(ticketRef, {
        status: status,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating status:', error);
      throw error;
    }
  }

  // Assign ticket to admin
  async assignTicket(ticketId: string, adminId: string) {
    try {
      const ticketRef = doc(this.db, 'supportMessages', ticketId);
      
      await updateDoc(ticketRef, {
        assignedTo: adminId,
        status: 'in_progress',
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error assigning ticket:', error);
      throw error;
    }
  }

  // Mark ticket as read by admin
  async markAsReadByAdmin(ticketId: string) {
    try {
      const ticketRef = doc(this.db, 'supportMessages', ticketId);
      await updateDoc(ticketRef, {
        unreadByAdmin: false
      });
    } catch (error) {
      console.error('Error marking as read:', error);
      throw error;
    }
  }

  // Unsubscribe from real-time listeners
  unsubscribeFromTickets() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  // Get unread count
  getUnreadCount(tickets: SupportTicket[]): number {
    return tickets.filter(t => t.unreadByAdmin).length;
  }

  // Send push notification to user
  private async sendPushNotificationToUser(
    userId: string,
    ticketId: string,
    adminName: string,
    message: string
  ): Promise<void> {
    try {
      // Get user's push token from Firestore
      const userRef = doc(this.db, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        console.log('User not found');
        return;
      }

      const userData = userSnap.data();
      const pushToken = userData['expoPushToken'];

      if (!pushToken) {
        console.log('User does not have a push token registered');
        return;
      }

      // Send the push notification
      await sendSupportMessageNotification(pushToken, ticketId, adminName, message);
      console.log('✅ Support push notification sent to user:', userId);
    } catch (error) {
      console.error('❌ Error sending support push notification:', error);
      // Don't throw - push notification failure shouldn't block message sending
    }
  }
}
