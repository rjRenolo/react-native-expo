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
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
  DocumentSnapshot,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  StorageReference
} from 'firebase/storage';
import { FirebaseService } from './firebase.service';
import { Product } from '../../models';

export interface ProductFilters {
  category?: string;
  isActive?: boolean;
  searchTerm?: string;
  minStock?: number;
  maxStock?: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface ProductSort {
  field: 'name' | 'price' | 'stock' | 'createdAt' | 'rating';
  direction: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private firebaseService = inject(FirebaseService);
  private productsCollection = 'products';

  /**
   * Get products with pagination, filters, and sorting
   */
  async getProducts(
    pageSize: number = 20,
    filters?: ProductFilters,
    sort?: ProductSort,
    lastDoc?: DocumentSnapshot
  ): Promise<{ products: Product[]; lastDoc: DocumentSnapshot | null }> {
    try {
      const constraints: QueryConstraint[] = [];

      // Apply filters
      if (filters?.category) {
        constraints.push(where('category', '==', filters.category));
      }
      if (filters?.isActive !== undefined) {
        constraints.push(where('isActive', '==', filters.isActive));
      }
      if (filters?.minStock !== undefined) {
        constraints.push(where('stock', '>=', filters.minStock));
      }

      // Apply sorting
      const sortField = sort?.field || 'createdAt';
      const sortDirection = sort?.direction || 'desc';
      constraints.push(orderBy(sortField, sortDirection));

      // Apply pagination
      if (lastDoc) {
        constraints.push(startAfter(lastDoc));
      }
      constraints.push(limit(pageSize));

      const productsRef = collection(this.firebaseService.firestore, this.productsCollection);
      const q = query(productsRef, ...constraints);
      const snapshot = await getDocs(q);

      let products = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data()['createdAt']?.toDate(),
        updatedAt: doc.data()['updatedAt']?.toDate()
      })) as Product[];

      // Client-side filtering for search and price range
      if (filters?.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        products = products.filter(p =>
          p.name.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower)
        );
      }

      if (filters?.minPrice !== undefined) {
        products = products.filter(p => p.price >= filters.minPrice!);
      }

      if (filters?.maxPrice !== undefined) {
        products = products.filter(p => p.price <= filters.maxPrice!);
      }

      const lastDocument = snapshot.docs[snapshot.docs.length - 1] || null;

      return { products, lastDoc: lastDocument };
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }

  /**
   * Get a single product by ID
   */
  async getProduct(productId: string): Promise<Product | null> {
    try {
      const productRef = doc(this.firebaseService.firestore, this.productsCollection, productId);
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        return {
          id: productSnap.id,
          ...productSnap.data(),
          createdAt: productSnap.data()['createdAt']?.toDate(),
          updatedAt: productSnap.data()['updatedAt']?.toDate()
        } as Product;
      }
      return null;
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  }

  /**
   * Create a new product
   */
  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, adminUid: string): Promise<string> {
    try {
      const productsRef = collection(this.firebaseService.firestore, this.productsCollection);
      const newProduct = {
        ...productData,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        rating: 0,
        reviewCount: 0
      };

      const docRef = await addDoc(productsRef, newProduct);
      return docRef.id;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }

  /**
   * Update an existing product
   */
  async updateProduct(productId: string, updates: Partial<Product>): Promise<void> {
    try {
      const productRef = doc(this.firebaseService.firestore, this.productsCollection, productId);
      await updateDoc(productRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  }

  /**
   * Delete a product
   */
  async deleteProduct(productId: string): Promise<void> {
    try {
      const productRef = doc(this.firebaseService.firestore, this.productsCollection, productId);
      
      // Get product to delete images
      const product = await this.getProduct(productId);
      if (product?.images && product.images.length > 0) {
        await this.deleteProductImages(product.images);
      }

      await deleteDoc(productRef);
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }

  /**
   * Upload product images to Firebase Storage
   */
  async uploadProductImages(productId: string, files: File[]): Promise<string[]> {
    try {
      const uploadPromises = files.map(async (file, index) => {
        const timestamp = Date.now();
        const fileName = `${timestamp}_${index}_${file.name}`;
        const storageRef = ref(
          this.firebaseService.storage,
          `products/${productId}/${fileName}`
        );

        await uploadBytes(storageRef, file);
        return await getDownloadURL(storageRef);
      });

      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('Error uploading images:', error);
      throw error;
    }
  }

  /**
   * Delete product images from Firebase Storage
   */
  async deleteProductImages(imageUrls: string[]): Promise<void> {
    try {
      const deletePromises = imageUrls.map(async (url) => {
        try {
          const storageRef = ref(this.firebaseService.storage, url);
          await deleteObject(storageRef);
        } catch (err) {
          console.warn('Failed to delete image:', url, err);
        }
      });

      await Promise.all(deletePromises);
    } catch (error) {
      console.error('Error deleting images:', error);
      throw error;
    }
  }

  /**
   * Get low stock products
   */
  async getLowStockProducts(threshold: number = 10): Promise<Product[]> {
    try {
      const productsRef = collection(this.firebaseService.firestore, this.productsCollection);
      const q = query(
        productsRef,
        where('stock', '<=', threshold),
        where('isActive', '==', true),
        orderBy('stock', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data()['createdAt']?.toDate(),
        updatedAt: doc.data()['updatedAt']?.toDate()
      })) as Product[];
    } catch (error) {
      console.error('Error fetching low stock products:', error);
      throw error;
    }
  }

  /**
   * Bulk update products
   */
  async bulkUpdateProducts(productIds: string[], updates: Partial<Product>): Promise<void> {
    try {
      const updatePromises = productIds.map(id =>
        this.updateProduct(id, updates)
      );
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Error bulk updating products:', error);
      throw error;
    }
  }

  /**
   * Bulk delete products
   */
  async bulkDeleteProducts(productIds: string[]): Promise<void> {
    try {
      const deletePromises = productIds.map(id => this.deleteProduct(id));
      await Promise.all(deletePromises);
    } catch (error) {
      console.error('Error bulk deleting products:', error);
      throw error;
    }
  }

  /**
   * Get stock status label and color
   */
  getStockStatus(stock: number): { label: string; colorClass: string } {
    if (stock === 0) {
      return { label: 'Out of Stock', colorClass: 'text-red-600 bg-red-50' };
    } else if (stock <= 10) {
      return { label: 'Low Stock', colorClass: 'text-orange-600 bg-orange-50' };
    } else if (stock <= 50) {
      return { label: 'In Stock', colorClass: 'text-yellow-600 bg-yellow-50' };
    } else {
      return { label: 'In Stock', colorClass: 'text-green-600 bg-green-50' };
    }
  }
}
