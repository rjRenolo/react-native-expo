import { Injectable, inject, signal } from '@angular/core';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  sendPasswordResetEmail,
  updatePassword,
  UserCredential
} from 'firebase/auth';
import {
  doc,
  getDoc,
  DocumentSnapshot
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  photoURL?: string;
  role: 'customer' | 'admin' | 'product_manager' | 'order_manager';
  createdAt: Date;
  updatedAt: Date;
  emailVerified: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private firebaseInject = inject(FirebaseService);
  
  // Signals for reactive state
  currentUser = signal<User | null>(null);
  isAuthenticated = signal<boolean>(false);
  
  // BehaviorSubject for observables
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  // Track if auth state has been initialized
  private authStateInitialized = new BehaviorSubject<boolean>(false);
  public authStateInitialized$ = this.authStateInitialized.asObservable();

  constructor() {
    // Listen to auth state changes
    onAuthStateChanged(this.firebaseInject.auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await this.getUserData(firebaseUser.uid);
        this.currentUser.set(userData);
        this.currentUserSubject.next(userData);
        this.isAuthenticated.set(true);
      } else {
        this.currentUser.set(null);
        this.currentUserSubject.next(null);
        this.isAuthenticated.set(false);
      }
      // Mark auth state as initialized after first check
      this.authStateInitialized.next(true);
    });
  }

  /**
   * Sign in with email and password
   */
  async signIn(email: string, password: string): Promise<UserCredential> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        this.firebaseInject.auth,
        email,
        password
      );
      return userCredential;
    } catch (error: any) {
      console.error('Sign in error:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Sign out the current user
   */
  async signOut(): Promise<void> {
    try {
      await signOut(this.firebaseInject.auth);
    } catch (error: any) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(this.firebaseInject.auth, email);
    } catch (error: any) {
      console.error('Password reset error:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Update user password
   */
  async changePassword(newPassword: string): Promise<void> {
    const user = this.firebaseInject.auth.currentUser;
    if (!user) {
      throw new Error('No user is currently signed in');
    }

    try {
      await updatePassword(user, newPassword);
    } catch (error: any) {
      console.error('Change password error:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Get user data from Firestore
   */
  async getUserData(uid: string): Promise<User | null> {
    try {
      const userDocRef = doc(this.firebaseInject.firestore, 'users', uid);
      const userSnap: DocumentSnapshot = await getDoc(userDocRef);
      
      if (userSnap.exists()) {
        const data = userSnap.data();
        return {
          uid,
          email: data['email'],
          displayName: data['displayName'],
          phoneNumber: data['phoneNumber'],
          photoURL: data['photoURL'],
          role: data['role'],
          createdAt: data['createdAt']?.toDate(),
          updatedAt: data['updatedAt']?.toDate(),
          emailVerified: data['emailVerified']
        } as User;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  }

  /**
   * Check if user has specific role
   */
  hasRole(roles: string[]): boolean {
    const user = this.currentUser();
    return user ? roles.includes(user.role) : false;
  }

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    return this.hasRole(['admin']);
  }

  /**
   * Check if user is product manager
   */
  isProductManager(): boolean {
    return this.hasRole(['admin', 'product_manager']);
  }

  /**
   * Check if user is order manager
   */
  isOrderManager(): boolean {
    return this.hasRole(['admin', 'order_manager']);
  }

  /**
   * Handle Firebase auth errors
   */
  private handleAuthError(error: any): Error {
    let message = 'An error occurred during authentication';
    
    switch (error.code) {
      case 'auth/invalid-email':
        message = 'Invalid email address';
        break;
      case 'auth/user-disabled':
        message = 'This account has been disabled';
        break;
      case 'auth/user-not-found':
        message = 'No account found with this email';
        break;
      case 'auth/wrong-password':
        message = 'Incorrect password';
        break;
      case 'auth/too-many-requests':
        message = 'Too many failed login attempts. Please try again later';
        break;
      case 'auth/weak-password':
        message = 'Password should be at least 6 characters';
        break;
      case 'auth/email-already-in-use':
        message = 'An account with this email already exists';
        break;
      case 'auth/requires-recent-login':
        message = 'Please sign in again to perform this action';
        break;
      default:
        message = error.message || message;
    }
    
    return new Error(message);
  }
}
