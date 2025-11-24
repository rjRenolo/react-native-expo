import { Injectable, inject } from '@angular/core';
import { FirebaseService } from './firebase.service';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs, 
  getDoc,
  doc,
  updateDoc,
  setDoc,
  startAfter,
  Timestamp,
  getCountFromServer
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { User } from '../../models';

export interface UserFilters {
  role?: 'customer' | 'admin' | 'product_manager' | 'order_manager';
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  searchTerm?: string;
}

export interface UserStats {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
  totalAdmins: number;
  newCustomersThisMonth: number;
}

export interface CustomerDetails extends User {
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: Date;
  addresses?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private firebaseService = inject(FirebaseService);

  /**
   * Get paginated list of users with filters
   */
  async getUsers(pageSize: number = 20, filters?: UserFilters, lastDoc?: any): Promise<{ users: User[], lastDoc: any }> {
    const db = this.firebaseService.firestore;
    const usersRef = collection(db, 'users');
    
    // Start with basic query - only use role filter to avoid compound index
    const constraints: any[] = [];
    
    // Only apply role filter at Firestore level
    if (filters?.role) {
      constraints.push(where('role', '==', filters.role));
    }
    
    constraints.push(orderBy('createdAt', 'desc'));
    
    if (lastDoc) {
      constraints.push(startAfter(lastDoc));
    }
    
    constraints.push(limit(pageSize * 2)); // Fetch more for client-side filtering
    
    const q = query(usersRef, ...constraints);
    const querySnapshot = await getDocs(q);
    
    let users: User[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      users.push({
        uid: doc.id,
        email: data['email'],
        displayName: data['displayName'],
        phoneNumber: data['phoneNumber'],
        photoURL: data['photoURL'],
        role: data['role'],
        isActive: data['isActive'] !== false,
        createdAt: data['createdAt']?.toDate(),
        updatedAt: data['updatedAt']?.toDate(),
        emailVerified: data['emailVerified']
      });
    });
    
    // Apply all other filters client-side
    if (filters?.isActive !== undefined) {
      users = users.filter(user => user.isActive === filters.isActive);
    }
    
    if (filters?.startDate) {
      const startDate = new Date(filters.startDate);
      users = users.filter(user => user.createdAt && user.createdAt >= startDate);
    }
    
    if (filters?.endDate) {
      const endDate = new Date(filters.endDate);
      users = users.filter(user => user.createdAt && user.createdAt <= endDate);
    }
    
    if (filters?.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      users = users.filter(user => 
        user.email.toLowerCase().includes(searchLower) ||
        user.displayName?.toLowerCase().includes(searchLower)
      );
    }
    
    // Limit to page size after filtering
    const filteredUsers = users.slice(0, pageSize);
    const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
    
    return { users: filteredUsers, lastDoc: lastVisible };
  }

  /**
   * Get single user by ID with additional details
   */
  async getUser(userId: string): Promise<CustomerDetails | null> {
    const db = this.firebaseService.firestore;
    const userDoc = await getDoc(doc(db, 'users', userId));
    
    if (!userDoc.exists()) {
      return null;
    }
    
    const data = userDoc.data();
    const user: CustomerDetails = {
      uid: userDoc.id,
      email: data['email'],
      displayName: data['displayName'],
      phoneNumber: data['phoneNumber'],
      photoURL: data['photoURL'],
      role: data['role'],
      isActive: data['isActive'] !== false,
      createdAt: data['createdAt']?.toDate(),
      updatedAt: data['updatedAt']?.toDate(),
      emailVerified: data['emailVerified']
    };
    
    // Get order statistics for customer
    if (user.role === 'customer') {
      const ordersRef = collection(db, 'orders');
      const ordersQuery = query(ordersRef, where('userId', '==', userId));
      const ordersSnapshot = await getDocs(ordersQuery);
      
      let totalSpent = 0;
      let lastOrderDate: Date | undefined;
      
      ordersSnapshot.forEach((doc) => {
        const orderData = doc.data();
        totalSpent += orderData['total'] || 0;
        
        const orderDate = orderData['createdAt']?.toDate();
        if (orderDate && (!lastOrderDate || orderDate > lastOrderDate)) {
          lastOrderDate = orderDate;
        }
      });
      
      user.totalOrders = ordersSnapshot.size;
      user.totalSpent = totalSpent;
      user.lastOrderDate = lastOrderDate;
      
      // Get addresses
      const addressesRef = collection(db, 'users', userId, 'addresses');
      const addressesSnapshot = await getDocs(addressesRef);
      user.addresses = addressesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    }
    
    return user;
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<UserStats> {
    const db = this.firebaseService.firestore;
    const usersRef = collection(db, 'users');
    
    // Total customers
    const customersQuery = query(usersRef, where('role', '==', 'customer'));
    const totalCustomersSnapshot = await getCountFromServer(customersQuery);
    const totalCustomers = totalCustomersSnapshot.data().count;
    
    // Active customers
    const activeCustomersQuery = query(
      usersRef, 
      where('role', '==', 'customer'),
      where('isActive', '==', true)
    );
    const activeCustomersSnapshot = await getCountFromServer(activeCustomersQuery);
    const activeCustomers = activeCustomersSnapshot.data().count;
    
    const suspendedCustomers = totalCustomers - activeCustomers;
    
    // Total admins
    const adminsQuery = query(
      usersRef,
      where('role', 'in', ['admin', 'product_manager', 'order_manager'])
    );
    const totalAdminsSnapshot = await getCountFromServer(adminsQuery);
    const totalAdmins = totalAdminsSnapshot.data().count;
    
    // New customers this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newCustomersQuery = query(
      usersRef,
      where('role', '==', 'customer'),
      where('createdAt', '>=', Timestamp.fromDate(startOfMonth))
    );
    const newCustomersSnapshot = await getCountFromServer(newCustomersQuery);
    const newCustomersThisMonth = newCustomersSnapshot.data().count;
    
    return {
      totalCustomers,
      activeCustomers,
      suspendedCustomers,
      totalAdmins,
      newCustomersThisMonth
    };
  }

  /**
   * Create new admin user
   */
  async createAdminUser(
    email: string,
    password: string,
    displayName: string,
    role: 'admin' | 'product_manager' | 'order_manager'
  ): Promise<string> {
    const auth = this.firebaseService.auth;
    const db = this.firebaseService.firestore;
    
    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    
    // Create user document with role
    await setDoc(doc(db, 'users', uid), {
      email,
      displayName,
      role,
      isActive: true,
      emailVerified: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    
    return uid;
  }

  /**
   * Update user information
   */
  async updateUser(
    userId: string,
    updates: {
      displayName?: string;
      phoneNumber?: string;
      role?: string;
      isActive?: boolean;
    }
  ): Promise<void> {
    const db = this.firebaseService.firestore;
    const userRef = doc(db, 'users', userId);
    
    await updateDoc(userRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  /**
   * Suspend or activate user account
   */
  async toggleUserStatus(userId: string, isActive: boolean): Promise<void> {
    await this.updateUser(userId, { isActive });
  }

  /**
   * Get all admin users
   */
  async getAdminUsers(): Promise<User[]> {
    const db = this.firebaseService.firestore;
    const usersRef = collection(db, 'users');
    
    // Fetch all users and filter client-side to avoid compound index
    const q = query(usersRef, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    
    const admins: User[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const role = data['role'];
      
      // Filter for admin roles only
      if (role === 'admin' || role === 'product_manager' || role === 'order_manager') {
        admins.push({
          uid: doc.id,
          email: data['email'],
          displayName: data['displayName'],
          phoneNumber: data['phoneNumber'],
          photoURL: data['photoURL'],
          role: role,
          isActive: data['isActive'] !== false,
          createdAt: data['createdAt']?.toDate(),
          updatedAt: data['updatedAt']?.toDate(),
          emailVerified: data['emailVerified']
        });
      }
    });
    
    return admins;
  }
}
