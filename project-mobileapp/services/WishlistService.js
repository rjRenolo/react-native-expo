import { db } from './firebaseConfig';
import { 
  collection, 
  doc,
  setDoc,
  deleteDoc,
  query, 
  where, 
  onSnapshot,
  getDocs,
  serverTimestamp
} from 'firebase/firestore';

class WishlistService {
  // Add product to wishlist
  async addToWishlist(userId, product) {
    try {
      const wishlistRef = doc(db, 'wishlists', `${userId}_${product.id}`);
      
      await setDoc(wishlistRef, {
        userId,
        productId: product.id,
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          images: product.images || [],
          image: product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/150',
          category: product.category,
          stock: product.stock,
        },
        addedAt: serverTimestamp(),
      });
      
      return true;
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      throw new Error('Failed to add to wishlist');
    }
  }

  // Remove product from wishlist
  async removeFromWishlist(userId, productId) {
    try {
      const wishlistRef = doc(db, 'wishlists', `${userId}_${productId}`);
      await deleteDoc(wishlistRef);
      return true;
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      throw new Error('Failed to remove from wishlist');
    }
  }

  // Check if product is in wishlist
  async isInWishlist(userId, productId) {
    try {
      const q = query(
        collection(db, 'wishlists'),
        where('userId', '==', userId),
        where('productId', '==', productId)
      );
      
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking wishlist:', error);
      return false;
    }
  }

  // Listen to user's wishlist in real-time
  listenToWishlist(userId, callback) {
    const q = query(
      collection(db, 'wishlists'),
      where('userId', '==', userId)
    );

    return onSnapshot(q, (snapshot) => {
      const wishlistItems = [];
      snapshot.forEach((doc) => {
        wishlistItems.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      // Sort by addedAt (newest first)
      wishlistItems.sort((a, b) => {
        const aTime = a.addedAt?.toMillis() || 0;
        const bTime = b.addedAt?.toMillis() || 0;
        return bTime - aTime;
      });
      
      callback(wishlistItems);
    }, (error) => {
      console.error('Error listening to wishlist:', error);
      callback([]);
    });
  }

  // Get wishlist count
  async getWishlistCount(userId) {
    try {
      const q = query(
        collection(db, 'wishlists'),
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      console.error('Error getting wishlist count:', error);
      return 0;
    }
  }
}

export default new WishlistService();
