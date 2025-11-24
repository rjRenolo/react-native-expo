import { db } from './firebaseConfig';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';
import NotificationService from './NotificationService';

const OrderService = {
  /**
   * Create a new order in Firestore
   * @param {Object} orderData - Order details
   * @returns {Promise<Object>} - Object with orderId and orderNumber
   */
  async createOrder(orderData) {
    try {
      const ordersRef = collection(db, 'orders');
      
      // Add server timestamp
      const orderWithTimestamp = {
        ...orderData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(ordersRef, orderWithTimestamp);
      
      // Use Firestore document ID as order number
      const orderNumber = `ORD-${docRef.id.substring(0, 8).toUpperCase()}`;
      
      // Update order with order number
      await updateDoc(docRef, { orderNumber });

      // Create notification for order placement
      await NotificationService.createNotification(
        orderData.userId,
        'order_placed',
        'Order Placed Successfully!',
        `Your order ${orderNumber} has been placed and is being processed.`,
        docRef.id
      );

      return {
        orderId: docRef.id,
        orderNumber: orderNumber,
      };
    } catch (error) {
      console.error('Error creating order:', error);
      throw new Error('Failed to create order');
    }
  },

  /**
   * Deduct stock for products after order is placed
   * @param {Array} cartItems - Array of cart items with id and quantity
   */
  async deductStock(cartItems) {
    try {
      const promises = cartItems.map(async (item) => {
        const productRef = doc(db, 'products', item.id);
        await updateDoc(productRef, {
          stock: increment(-item.quantity),
          updatedAt: serverTimestamp(),
        });
      });

      await Promise.all(promises);
    } catch (error) {
      console.error('Error deducting stock:', error);
      throw new Error('Failed to update product stock');
    }
  },

  /**
   * Generate a unique order number
   * @returns {string} - Formatted order number
   */
  generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `ORD-${timestamp}-${random}`;
  },

  /**
   * Get all orders for a specific user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} - Array of orders
   */
  async getUserOrders(userId) {
    try {
      const ordersRef = collection(db, 'orders');
      const q = query(
        ordersRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const orders = [];
      
      querySnapshot.forEach((doc) => {
        orders.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return orders;
    } catch (error) {
      console.error('Error fetching user orders:', error);
      throw new Error('Failed to fetch orders');
    }
  },
};

export default OrderService;
