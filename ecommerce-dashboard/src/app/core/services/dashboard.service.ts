import { Injectable, inject } from '@angular/core';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getCountFromServer,
  Timestamp
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';

export interface DashboardMetrics {
  totalRevenue: number;
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
  totalOrders: number;
  todayOrders: number;
  weekOrders: number;
  monthOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  pendingOrdersCount: number;
  averageOrderValue: number;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  userName: string;
  userEmail: string;
  total: number;
  status: string;
  createdAt: Date;
  itemsCount: number;
}

export interface TopProduct {
  id: string;
  name: string;
  category: string;
  totalSold: number;
  revenue: number;
  imageUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private firebaseService = inject(FirebaseService);

  /**
   * Get dashboard metrics
   */
  async getMetrics(): Promise<DashboardMetrics> {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    try {
      // Get all orders
      const ordersRef = collection(this.firebaseService.firestore, 'orders');
      const ordersSnapshot = await getDocs(ordersRef);
      
      let totalRevenue = 0;
      let todayRevenue = 0;
      let weekRevenue = 0;
      let monthRevenue = 0;
      let todayOrders = 0;
      let weekOrders = 0;
      let monthOrders = 0;
      let pendingOrdersCount = 0;

      ordersSnapshot.forEach((doc) => {
        const data = doc.data();
        const total = data['total'] || 0;
        const createdAt = data['createdAt']?.toDate();
        const status = data['status'];

        totalRevenue += total;

        if (createdAt) {
          if (createdAt >= todayStart) {
            todayRevenue += total;
            todayOrders++;
          }
          if (createdAt >= weekStart) {
            weekRevenue += total;
            weekOrders++;
          }
          if (createdAt >= monthStart) {
            monthRevenue += total;
            monthOrders++;
          }
        }

        if (status === 'pending') {
          pendingOrdersCount++;
        }
      });

      // Get total customers
      const usersRef = collection(this.firebaseService.firestore, 'users');
      const usersQuery = query(usersRef, where('role', '==', 'customer'));
      const usersCount = await getCountFromServer(usersQuery);

      // Get total products
      const productsRef = collection(this.firebaseService.firestore, 'products');
      const productsCount = await getCountFromServer(query(productsRef));

      // Get low stock products (stock <= 10)
      const lowStockQuery = query(productsRef, where('stock', '<=', 10));
      const lowStockCount = await getCountFromServer(lowStockQuery);

      const averageOrderValue = ordersSnapshot.size > 0 
        ? totalRevenue / ordersSnapshot.size 
        : 0;

      return {
        totalRevenue,
        todayRevenue,
        weekRevenue,
        monthRevenue,
        totalOrders: ordersSnapshot.size,
        todayOrders,
        weekOrders,
        monthOrders,
        totalCustomers: usersCount.data().count,
        totalProducts: productsCount.data().count,
        lowStockCount: lowStockCount.data().count,
        pendingOrdersCount,
        averageOrderValue
      };
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      throw error;
    }
  }

  /**
   * Get recent orders
   */
  async getRecentOrders(limitCount: number = 10): Promise<RecentOrder[]> {
    try {
      const ordersRef = collection(this.firebaseService.firestore, 'orders');
      const ordersQuery = query(
        ordersRef,
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const ordersSnapshot = await getDocs(ordersQuery);
      
      return ordersSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          orderNumber: data['orderNumber'],
          userName: data['userName'],
          userEmail: data['userEmail'],
          total: data['total'],
          status: data['status'],
          createdAt: data['createdAt']?.toDate(),
          itemsCount: data['items']?.length || 0
        };
      });
    } catch (error) {
      console.error('Error fetching recent orders:', error);
      throw error;
    }
  }

  /**
   * Get top selling products
   */
  async getTopProducts(limitCount: number = 5): Promise<TopProduct[]> {
    try {
      const ordersRef = collection(this.firebaseService.firestore, 'orders');
      const ordersSnapshot = await getDocs(ordersRef);

      // Aggregate product sales
      const productSales = new Map<string, {
        name: string;
        category: string;
        totalSold: number;
        revenue: number;
        imageUrl?: string;
      }>();

      ordersSnapshot.forEach(doc => {
        const data = doc.data();
        const items = data['items'] || [];

        items.forEach((item: any) => {
          const productId = item.productId;
          const existing = productSales.get(productId);

          if (existing) {
            existing.totalSold += item.quantity;
            existing.revenue += item.price * item.quantity;
          } else {
            productSales.set(productId, {
              name: item.productName,
              category: item.category || 'Uncategorized',
              totalSold: item.quantity,
              revenue: item.price * item.quantity,
              imageUrl: item.imageUrl
            });
          }
        });
      });

      // Convert to array and sort by total sold
      const topProducts: TopProduct[] = Array.from(productSales.entries())
        .map(([id, data]) => ({ id, ...data }))
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, limitCount);

      return topProducts;
    } catch (error) {
      console.error('Error fetching top products:', error);
      throw error;
    }
  }

  /**
   * Get status badge class
   */
  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }
}
