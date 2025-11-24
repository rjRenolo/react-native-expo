import { Injectable, inject } from '@angular/core';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  where,
  getCountFromServer
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { Category } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private firebaseService = inject(FirebaseService);
  private categoriesCollection = 'categories';

  /**
   * Get all categories
   */
  async getCategories(): Promise<Category[]> {
    try {
      const categoriesRef = collection(this.firebaseService.firestore, this.categoriesCollection);
      const q = query(categoriesRef, orderBy('name', 'asc'));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data()['createdAt']?.toDate()
      })) as Category[];
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  /**
   * Get a single category by ID
   */
  async getCategory(categoryId: string): Promise<Category | null> {
    try {
      const categoryRef = doc(this.firebaseService.firestore, this.categoriesCollection, categoryId);
      const categorySnap = await getDoc(categoryRef);

      if (categorySnap.exists()) {
        return {
          id: categorySnap.id,
          ...categorySnap.data(),
          createdAt: categorySnap.data()['createdAt']?.toDate()
        } as Category;
      }
      return null;
    } catch (error) {
      console.error('Error fetching category:', error);
      throw error;
    }
  }

  /**
   * Create a new category
   */
  async createCategory(categoryData: Omit<Category, 'id' | 'createdAt'>): Promise<string> {
    try {
      const categoriesRef = collection(this.firebaseService.firestore, this.categoriesCollection);
      const newCategory = {
        ...categoryData,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(categoriesRef, newCategory);
      return docRef.id;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }

  /**
   * Update an existing category
   */
  async updateCategory(categoryId: string, updates: Partial<Category>): Promise<void> {
    try {
      const categoryRef = doc(this.firebaseService.firestore, this.categoriesCollection, categoryId);
      await updateDoc(categoryRef, updates);
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  /**
   * Delete a category (only if no products use it)
   */
  async deleteCategory(categoryId: string): Promise<void> {
    try {
      // Check if any products use this category
      const productsRef = collection(this.firebaseService.firestore, 'products');
      const q = query(productsRef, where('category', '==', categoryId));
      const count = await getCountFromServer(q);

      if (count.data().count > 0) {
        throw new Error('Cannot delete category: Products are still using this category');
      }

      const categoryRef = doc(this.firebaseService.firestore, this.categoriesCollection, categoryId);
      await deleteDoc(categoryRef);
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }

  /**
   * Get product count for a category
   */
  async getCategoryProductCount(categoryId: string): Promise<number> {
    try {
      const productsRef = collection(this.firebaseService.firestore, 'products');
      const q = query(productsRef, where('category', '==', categoryId));
      const count = await getCountFromServer(q);
      return count.data().count;
    } catch (error) {
      console.error('Error getting category product count:', error);
      return 0;
    }
  }
}
