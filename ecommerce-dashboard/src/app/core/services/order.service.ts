import { Injectable, inject } from '@angular/core';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
  DocumentSnapshot,
  serverTimestamp,
  Timestamp,
  addDoc
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { Order, OrderStatus } from '../../models';
import { sendOrderUpdateNotification } from '../../utils/pushNotifications';

export interface OrderFilters {
  status?: OrderStatus;
  startDate?: Date;
  endDate?: Date;
  searchTerm?: string; // Search by order number or customer email
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private firebaseService = inject(FirebaseService);
  private ordersCollection = 'orders';

  /**
   * Get orders with pagination and filters
   */
  async getOrders(
    pageSize: number = 20,
    filters?: OrderFilters,
    lastDoc?: DocumentSnapshot
  ): Promise<{ orders: Order[]; lastDoc: DocumentSnapshot | null }> {
    try {
      const constraints: QueryConstraint[] = [];

      // Apply filters
      if (filters?.status) {
        constraints.push(where('status', '==', filters.status));
      }
      
      if (filters?.startDate) {
        constraints.push(where('createdAt', '>=', Timestamp.fromDate(filters.startDate)));
      }
      
      if (filters?.endDate) {
        constraints.push(where('createdAt', '<=', Timestamp.fromDate(filters.endDate)));
      }

      // Default ordering by createdAt desc
      constraints.push(orderBy('createdAt', 'desc'));
      constraints.push(limit(pageSize));

      // Pagination
      if (lastDoc) {
        constraints.push(startAfter(lastDoc));
      }

      const ordersRef = collection(this.firebaseService.firestore, this.ordersCollection);
      const q = query(ordersRef, ...constraints);
      const snapshot = await getDocs(q);

      let orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data()['createdAt']?.toDate(),
        updatedAt: doc.data()['updatedAt']?.toDate(),
        cancelledAt: doc.data()['cancelledAt']?.toDate(),
        statusHistory: doc.data()['statusHistory']?.map((sh: any) => ({
          ...sh,
          timestamp: sh.timestamp?.toDate()
        }))
      })) as Order[];

      // Client-side search filter if searchTerm provided
      if (filters?.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        orders = orders.filter(order => 
          order.orderNumber.toLowerCase().includes(searchLower) ||
          order.userEmail.toLowerCase().includes(searchLower) ||
          order.userName.toLowerCase().includes(searchLower)
        );
      }

      return {
        orders,
        lastDoc: snapshot.docs[snapshot.docs.length - 1] || null
      };
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  }

  /**
   * Get a single order by ID
   */
  async getOrder(orderId: string): Promise<Order | null> {
    try {
      const orderRef = doc(this.firebaseService.firestore, this.ordersCollection, orderId);
      const orderSnap = await getDoc(orderRef);

      if (orderSnap.exists()) {
        return {
          id: orderSnap.id,
          ...orderSnap.data(),
          createdAt: orderSnap.data()['createdAt']?.toDate(),
          updatedAt: orderSnap.data()['updatedAt']?.toDate(),
          cancelledAt: orderSnap.data()['cancelledAt']?.toDate(),
          statusHistory: orderSnap.data()['statusHistory']?.map((sh: any) => ({
            ...sh,
            timestamp: sh.timestamp?.toDate()
          }))
        } as Order;
      }
      return null;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  }

  /**
   * Update order status
   */
  async updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    adminUid: string,
    trackingNumber?: string
  ): Promise<void> {
    try {
      const order = await this.getOrder(orderId);
      if (!order) throw new Error('Order not found');

      const statusHistoryEntry = {
        status: newStatus,
        timestamp: new Date(),
        updatedBy: adminUid
      };

      const updates: any = {
        status: newStatus,
        statusHistory: [...(order.statusHistory || []), statusHistoryEntry],
        updatedAt: serverTimestamp()
      };

      if (trackingNumber) {
        updates.trackingNumber = trackingNumber;
      }

      const orderRef = doc(this.firebaseService.firestore, this.ordersCollection, orderId);
      await updateDoc(orderRef, updates);

      // Create Firestore notification for in-app display
      await this.createNotification(order.userId, newStatus, orderId);

      // Send push notification to user's device
      await this.sendPushNotification(order.userId, orderId, newStatus);
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string, reason: string, adminUid: string): Promise<void> {
    try {
      const order = await this.getOrder(orderId);
      if (!order) throw new Error('Order not found');

      // Check if order can be cancelled
      if (!['pending', 'processing'].includes(order.status)) {
        throw new Error('Order cannot be cancelled at this stage');
      }

      const statusHistoryEntry = {
        status: 'cancelled' as OrderStatus,
        timestamp: new Date(),
        updatedBy: adminUid
      };

      await updateDoc(doc(this.firebaseService.firestore, this.ordersCollection, orderId), {
        status: 'cancelled',
        cancelReason: reason,
        cancelledAt: serverTimestamp(),
        statusHistory: [...(order.statusHistory || []), statusHistoryEntry],
        updatedAt: serverTimestamp()
      });

      // TODO: Reverse stock for cancelled items
      await this.reverseStock(order);

      // Create Firestore notification
      await this.createNotification(order.userId, 'cancelled', orderId);

      // Send push notification
      await this.sendPushNotification(order.userId, orderId, 'cancelled');
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw error;
    }
  }

  /**
   * Get order statistics
   */
  async getOrderStats(): Promise<{
    total: number;
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
  }> {
    try {
      const ordersRef = collection(this.firebaseService.firestore, this.ordersCollection);
      const snapshot = await getDocs(ordersRef);

      const stats = {
        total: snapshot.size,
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0
      };

      snapshot.docs.forEach(doc => {
        const status = doc.data()['status'] as OrderStatus;
        if (status in stats) {
          stats[status]++;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error fetching order stats:', error);
      throw error;
    }
  }

  /**
   * Reverse stock for cancelled order
   */
  private async reverseStock(order: Order): Promise<void> {
    // TODO: Implement stock reversal logic
    // This would update product stock quantities
    console.log('Reversing stock for order:', order.id);
  }

  /**
   * Create notification for customer
   */
  private async createNotification(
    userId: string,
    status: OrderStatus,
    orderId: string
  ): Promise<void> {
    try {
      const notificationMessages: Record<OrderStatus, { title: string; message: string }> = {
        pending: {
          title: 'Order Placed',
          message: 'Your order has been placed successfully'
        },
        processing: {
          title: 'Order Processing',
          message: 'Your order is being processed'
        },
        shipped: {
          title: 'Order Shipped',
          message: 'Your order has been shipped'
        },
        delivered: {
          title: 'Order Delivered',
          message: 'Your order has been delivered'
        },
        cancelled: {
          title: 'Order Cancelled',
          message: 'Your order has been cancelled'
        }
      };

      const notification = notificationMessages[status];

      await addDoc(collection(this.firebaseService.firestore, 'notifications'), {
        userId,
        orderId,
        type: `order_${status}`,
        title: notification.title,
        message: notification.message,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error creating notification:', error);
      // Don't throw - notification failure shouldn't block order update
    }
  }

  /**
   * Send push notification to user's device
   */
  private async sendPushNotification(
    userId: string,
    orderId: string,
    status: OrderStatus
  ): Promise<void> {
    try {
      console.log('🔔 Attempting to send push notification...');
      console.log('   User ID:', userId);
      console.log('   Order ID:', orderId);
      console.log('   Status:', status);

      // Get user's push token from Firestore
      const userRef = doc(this.firebaseService.firestore, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        console.warn('⚠️ User not found in Firestore');
        return;
      }

      const userData = userSnap.data();
      const pushToken = userData['expoPushToken'];

      console.log('   Push Token:', pushToken ? '✅ Found' : '❌ Not found');

      if (!pushToken) {
        console.warn('⚠️ User does not have a push token registered');
        console.log('💡 Tip: Make sure user logged in on mobile app (development build)');
        return;
      }

      console.log('   Calling push notification API...');
      
      // Send the push notification
      const result = await sendOrderUpdateNotification(pushToken, orderId, status);
      
      if (result) {
        console.log('✅ Push notification sent successfully!');
        console.log('   Result:', result);
      } else {
        console.warn('⚠️ Push notification API returned null');
      }
    } catch (error) {
      console.error('❌ Error sending push notification:', error);
      // Don't throw - push notification failure shouldn't block order update
    }
  }
}
