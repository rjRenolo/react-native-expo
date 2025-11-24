import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore';
import { db } from './firebaseConfig';

class RatingService {
  // Add or update a rating for a product
  async addRating(userId, productId, orderId, rating, review = '') {
    try {
      // Validate rating
      if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Check if user has already rated this product from this order
      const existingRatingQuery = query(
        collection(db, 'ratings'),
        where('userId', '==', userId),
        where('productId', '==', productId),
        where('orderId', '==', orderId)
      );
      const existingRatings = await getDocs(existingRatingQuery);

      let ratingId;

      if (!existingRatings.empty) {
        // Update existing rating
        ratingId = existingRatings.docs[0].id;
        await updateDoc(doc(db, 'ratings', ratingId), {
          rating,
          review,
          updatedAt: serverTimestamp(),
        });
      } else {
        // Add new rating
        const ratingData = {
          userId,
          productId,
          orderId,
          rating,
          review,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        const docRef = await addDoc(collection(db, 'ratings'), ratingData);
        ratingId = docRef.id;
      }

      // Recalculate product rating
      await this.recalculateProductRating(productId);

      return ratingId;
    } catch (error) {
      console.error('Error adding rating:', error);
      throw error;
    }
  }

  // Recalculate product's average rating and review count
  async recalculateProductRating(productId) {
    try {
      await runTransaction(db, async (transaction) => {
        // Get all ratings for this product
        const ratingsQuery = query(
          collection(db, 'ratings'),
          where('productId', '==', productId)
        );
        const ratingsSnapshot = await getDocs(ratingsQuery);

        let totalRating = 0;
        let reviewCount = 0;

        ratingsSnapshot.forEach((doc) => {
          const ratingData = doc.data();
          totalRating += ratingData.rating;
          reviewCount++;
        });

        const averageRating = reviewCount > 0 ? totalRating / reviewCount : 0;

        // Update product with new rating and review count
        const productRef = doc(db, 'products', productId);
        transaction.update(productRef, {
          rating: averageRating,
          reviewCount: reviewCount,
        });
      });

      console.log('✅ Product rating recalculated successfully');
    } catch (error) {
      console.error('❌ Error recalculating product rating:', error);
      throw error;
    }
  }

  // Get user's rating for a specific product from a specific order
  async getUserRating(userId, productId, orderId) {
    try {
      const ratingsQuery = query(
        collection(db, 'ratings'),
        where('userId', '==', userId),
        where('productId', '==', productId),
        where('orderId', '==', orderId)
      );
      const ratingsSnapshot = await getDocs(ratingsQuery);

      if (ratingsSnapshot.empty) {
        return null;
      }

      const ratingDoc = ratingsSnapshot.docs[0];
      return {
        id: ratingDoc.id,
        ...ratingDoc.data(),
      };
    } catch (error) {
      console.error('Error getting user rating:', error);
      throw error;
    }
  }

  // Get all ratings for a product (with user details)
  async getProductRatings(productId, limit = 10) {
    try {
      const ratingsQuery = query(
        collection(db, 'ratings'),
        where('productId', '==', productId),
        orderBy('createdAt', 'desc')
      );
      const ratingsSnapshot = await getDocs(ratingsQuery);

      const ratings = [];
      for (const ratingDoc of ratingsSnapshot.docs) {
        const ratingData = ratingDoc.data();
        
        // Get user details
        const userDoc = await getDoc(doc(db, 'users', ratingData.userId));
        const userData = userDoc.exists() ? userDoc.data() : null;

        ratings.push({
          id: ratingDoc.id,
          ...ratingData,
          userName: userData?.name || 'Anonymous',
          userEmail: userData?.email || '',
          createdAt: ratingData.createdAt?.toDate(),
        });

        if (ratings.length >= limit) break;
      }

      return ratings;
    } catch (error) {
      console.error('Error getting product ratings:', error);
      throw error;
    }
  }

  // Check if user can rate a product (order must be delivered)
  async canUserRateProduct(userId, productId, orderId) {
    try {
      // Get the order
      const orderDoc = await getDoc(doc(db, 'orders', orderId));
      
      if (!orderDoc.exists()) {
        return { canRate: false, reason: 'Order not found' };
      }

      const orderData = orderDoc.data();

      // Check if order belongs to user
      if (orderData.userId !== userId) {
        return { canRate: false, reason: 'Order does not belong to user' };
      }

      // Check if order is delivered
      if (orderData.status !== 'delivered') {
        return { canRate: false, reason: 'Order must be delivered before rating' };
      }

      // Check if order contains the product
      const hasProduct = orderData.items.some(item => item.productId === productId);
      if (!hasProduct) {
        return { canRate: false, reason: 'Product not in order' };
      }

      return { canRate: true, reason: null };
    } catch (error) {
      console.error('Error checking rating eligibility:', error);
      return { canRate: false, reason: 'Error checking eligibility' };
    }
  }

  // Get products that user can rate from delivered orders
  async getRateableProducts(userId) {
    try {
      const ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', userId),
        where('status', '==', 'delivered')
      );
      const ordersSnapshot = await getDocs(ordersQuery);

      const rateableProducts = [];

      for (const orderDoc of ordersSnapshot.docs) {
        const orderData = orderDoc.data();
        
        for (const item of orderData.items) {
          // Check if user has already rated this product from this order
          const existingRating = await this.getUserRating(
            userId,
            item.productId,
            orderDoc.id
          );

          rateableProducts.push({
            orderId: orderDoc.id,
            orderNumber: orderData.orderNumber,
            orderDate: orderData.createdAt?.toDate(),
            productId: item.productId,
            productName: item.name,
            productImage: item.image || item.imageUrl,
            hasRating: !!existingRating,
            rating: existingRating?.rating || null,
            review: existingRating?.review || null,
          });
        }
      }

      return rateableProducts;
    } catch (error) {
      console.error('Error getting rateable products:', error);
      throw error;
    }
  }
}

export default new RatingService();
