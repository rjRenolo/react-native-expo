import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getDoc,
  doc,
  startAfter
} from 'firebase/firestore';
import { db } from './firebaseConfig';

class ProductService {
  constructor() {
    this.categoryCache = null;
  }

  /**
   * Get category name by ID
   */
  async getCategoryName(categoryId) {
    if (!this.categoryCache) {
      await this.loadCategoryCache();
    }
    
    const category = this.categoryCache.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  }

  /**
   * Load all categories into cache
   */
  async loadCategoryCache() {
    try {
      this.categoryCache = await this.getCategories();
    } catch (error) {
      console.error('Error loading category cache:', error);
      this.categoryCache = [];
    }
  }

  /**
   * Get paginated products with filters
   */
  async getProducts(options = {}) {
    const {
      pageSize = 10,
      category = null,
      searchTerm = null,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      lastDoc = null
    } = options;

    try {
      const productsRef = collection(db, 'products');
      const constraints = [];

      // Only use orderBy for sorting - avoid compound indexes
      constraints.push(orderBy(sortBy, sortOrder));

      // Pagination
      if (lastDoc) {
        constraints.push(startAfter(lastDoc));
      }
      constraints.push(limit(pageSize * 3)); // Fetch more for client-side filtering

      const q = query(productsRef, ...constraints);
      const querySnapshot = await getDocs(q);

      // Ensure categories are loaded
      if (!this.categoryCache) {
        await this.loadCategoryCache();
      }

      let products = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Get category name from cache
        const categoryName = this.categoryCache.find(cat => cat.id === data.category)?.name || data.category;
        
        products.push({
          id: doc.id,
          name: data.name,
          description: data.description,
          category: categoryName,
          categoryId: data.category,
          price: data.price,
          stock: data.stock,
          images: data.images || [],
          rating: data.rating || 0,
          reviewCount: data.reviewCount || 0,
          isActive: data.isActive,
          createdAt: data.createdAt?.toDate(),
        });
      });

      // Client-side filtering for isActive
      products = products.filter(product => product.isActive === true);

      // Client-side filter by category
      if (category) {
        products = products.filter(product => product.category === category);
      }

      // Client-side search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        products = products.filter(product =>
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower)
        );
      }

      // Limit to requested page size after filtering
      const paginatedProducts = products.slice(0, pageSize);
      const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];

      return {
        products: paginatedProducts,
        lastDoc: lastVisible,
        hasMore: products.length >= pageSize
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }

  /**
   * Get single product by ID
   */
  async getProduct(productId) {
    try {
      const productDoc = await getDoc(doc(db, 'products', productId));
      
      if (!productDoc.exists()) {
        throw new Error('Product not found');
      }

      // Ensure categories are loaded
      if (!this.categoryCache) {
        await this.loadCategoryCache();
      }

      const data = productDoc.data();
      // Get category name from cache
      const categoryName = this.categoryCache.find(cat => cat.id === data.category)?.name || data.category;
      
      return {
        id: productDoc.id,
        name: data.name,
        description: data.description,
        category: categoryName,
        categoryId: data.category,
        price: data.price,
        stock: data.stock,
        images: data.images || [],
        rating: data.rating || 0,
        reviewCount: data.reviewCount || 0,
        isActive: data.isActive,
        createdAt: data.createdAt?.toDate(),
      };
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  }

  /**
   * Get all categories
   */
  async getCategories() {
    try {
      const categoriesRef = collection(db, 'categories');
      const q = query(categoriesRef, orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);

      const categories = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        categories.push({
          id: doc.id,
          name: data.name,
          description: data.description
        });
      });

      return categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }
}

export default new ProductService();
