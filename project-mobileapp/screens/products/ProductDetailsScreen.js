import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductService from '../../services/ProductService';
import WishlistService from '../../services/WishlistService';
import RatingService from '../../services/RatingService';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

const { width } = Dimensions.get('window');

export default function ProductDetailsScreen({ route, navigation }) {
  const { productId } = route.params;
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    loadProduct();
    loadReviews();
  }, []);

  useEffect(() => {
    if (user && product) {
      checkWishlistStatus();
    }
  }, [user, product]);

  const loadProduct = async () => {
    try {
      const data = await ProductService.getProduct(productId);
      setProduct(data);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    setReviewsLoading(true);
    try {
      const reviewsData = await RatingService.getProductRatings(productId, 10);
      setReviews(reviewsData);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setReviewsLoading(false);
    }
  };

  const checkWishlistStatus = async () => {
    try {
      const inWishlist = await WishlistService.isInWishlist(user.uid, productId);
      setIsInWishlist(inWishlist);
    } catch (error) {
      console.error('Error checking wishlist:', error);
    }
  };

  const handleAddToCart = () => {
    if (product.stock > 0) {
      addToCart(product, 1);
      showAlert({
        type: 'success',
        title: 'Added to Cart',
        message: `${product.name} has been added to your cart.`,
        buttons: [
          { 
            text: 'Continue Shopping', 
            style: 'cancel',
            onPress: () => {}
          },
          { 
            text: 'View Cart', 
            onPress: () => navigation.navigate('Cart')
          },
        ],
      });
    } else {
      showAlert({
        type: 'error',
        title: 'Out of Stock',
        message: 'This product is currently out of stock.',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) {
      showAlert({
        type: 'warning',
        title: 'Login Required',
        message: 'Please login to add items to your wishlist.',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return;
    }

    setWishlistLoading(true);
    
    try {
      if (isInWishlist) {
        await WishlistService.removeFromWishlist(user.uid, productId);
        setIsInWishlist(false);
        showAlert({
          type: 'success',
          title: 'Removed from Wishlist',
          message: `${product.name} has been removed from your wishlist.`,
          buttons: [{ text: 'OK', style: 'cancel' }],
        });
      } else {
        await WishlistService.addToWishlist(user.uid, product);
        setIsInWishlist(true);
        showAlert({
          type: 'success',
          title: 'Added to Wishlist',
          message: `${product.name} has been added to your wishlist.`,
          buttons: [
            { text: 'OK', style: 'cancel' },
            { 
              text: 'View Wishlist', 
              onPress: () => navigation.navigate('Wishlist')
            },
          ],
        });
      }
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Error',
        message: 'Failed to update wishlist. Please try again.',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
    } finally {
      setWishlistLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    );
  }

  const images = product.images.length > 0 ? product.images : ['https://via.placeholder.com/400'];

  return (
    <ScrollView style={styles.container}>
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        buttons={alertConfig.buttons}
        onClose={hideAlert}
      />
      
      {/* Image Carousel */}
      <View style={styles.carouselContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setSelectedImage(index);
          }}
          scrollEventThrottle={16}
        >
          {images.map((uri, index) => (
            <Image
              key={index}
              source={{ uri }}
              style={styles.carouselImage}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
        
        {/* Image Indicators */}
        <View style={styles.indicators}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                selectedImage === index && styles.indicatorActive
              ]}
            />
          ))}
        </View>

        {/* Wishlist Button */}
        <TouchableOpacity
          style={styles.wishlistButton}
          onPress={handleAddToWishlist}
          disabled={wishlistLoading}
        >
          {wishlistLoading ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Ionicons
              name={isInWishlist ? 'heart' : 'heart-outline'}
              size={28}
              color={isInWishlist ? Colors.danger : Colors.text}
            />
          )}
        </TouchableOpacity>
      </View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.category}>{product.category}</Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Text style={styles.rating}>⭐ {product.rating.toFixed(1)}</Text>
          <Text style={styles.reviewCount}>({product.reviewCount} reviews)</Text>
        </View>

        {/* Price */}
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>

        {/* Stock Status */}
        {product.stock > 0 ? (
          <Text style={styles.inStock}>In Stock: {product.stock} available</Text>
        ) : (
          <Text style={styles.outOfStock}>Out of Stock</Text>
        )}

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>

        {/* Add to Cart Button */}
        <TouchableOpacity
          style={[
            styles.addToCartButton,
            product.stock === 0 && styles.addToCartButtonDisabled
          ]}
          onPress={handleAddToCart}
          disabled={product.stock === 0}
        >
          <Text style={styles.addToCartText}>
            {product.stock > 0 ? 'Add to Cart 🛒' : 'Out of Stock'}
          </Text>
        </TouchableOpacity>

        {/* Reviews Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Reviews</Text>
          {reviewsLoading ? (
            <View style={styles.reviewsLoading}>
              <ActivityIndicator size="small" color={Colors.primary} />
            </View>
          ) : reviews.length > 0 ? (
            <View style={styles.reviewsList}>
              {reviews.map((review) => (
                <View key={review.id} style={styles.reviewItem}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewUserInfo}>
                      <View style={styles.reviewAvatar}>
                        <Text style={styles.reviewAvatarText}>
                          {review.userName?.charAt(0).toUpperCase() || 'A'}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.reviewUserName}>{review.userName}</Text>
                        <View style={styles.reviewStars}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Ionicons
                              key={star}
                              name={star <= review.rating ? 'star' : 'star-outline'}
                              size={14}
                              color={Colors.warning}
                            />
                          ))}
                        </View>
                      </View>
                    </View>
                    <Text style={styles.reviewDate}>
                      {review.createdAt?.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  {review.review && (
                    <Text style={styles.reviewText}>{review.review}</Text>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.reviewsPlaceholder}>
              <Ionicons name="chatbox-outline" size={40} color={Colors.gray400} />
              <Text style={styles.placeholderText}>No reviews yet</Text>
              <Text style={styles.placeholderSubtext}>Be the first to review this product!</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: Fonts.lg,
    color: Colors.danger,
  },
  carouselContainer: {
    position: 'relative',
  },
  carouselImage: {
    width: width,
    height: width,
    backgroundColor: Colors.gray200,
  },
  indicators: {
    position: 'absolute',
    bottom: Spacing.md,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    marginHorizontal: 4,
    opacity: 0.5,
  },
  indicatorActive: {
    opacity: 1,
    width: 10,
    height: 10,
  },
  wishlistButton: {
    position: 'absolute',
    top: Spacing.lg,
    right: Spacing.lg,
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  wishlistIcon: {
    fontSize: Fonts.xxl,
  },
  infoContainer: {
    padding: Spacing.lg,
  },
  productName: {
    fontSize: Fonts.xxl,
    fontWeight: 'bold',
    color: Colors.gray900,
    marginBottom: Spacing.sm,
  },
  category: {
    fontSize: Fonts.md,
    color: Colors.gray500,
    marginBottom: Spacing.md,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  rating: {
    fontSize: Fonts.lg,
    color: Colors.gray700,
  },
  reviewCount: {
    fontSize: Fonts.md,
    color: Colors.gray500,
    marginLeft: Spacing.sm,
  },
  price: {
    fontSize: Fonts.xxxl,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  inStock: {
    fontSize: Fonts.md,
    color: Colors.success,
    marginBottom: Spacing.lg,
  },
  outOfStock: {
    fontSize: Fonts.md,
    color: Colors.danger,
    fontWeight: '600',
    marginBottom: Spacing.lg,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Fonts.lg,
    fontWeight: 'bold',
    color: Colors.gray900,
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: Fonts.md,
    color: Colors.gray700,
    lineHeight: 24,
  },
  addToCartButton: {
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  addToCartButtonDisabled: {
    backgroundColor: Colors.gray400,
  },
  addToCartText: {
    color: Colors.white,
    fontSize: Fonts.lg,
    fontWeight: 'bold',
  },
  reviewsLoading: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  reviewsList: {
    gap: Spacing.md,
  },
  reviewItem: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  reviewUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewAvatarText: {
    color: Colors.white,
    fontSize: Fonts.md,
    fontWeight: '700',
  },
  reviewUserName: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  reviewStars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewDate: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  reviewText: {
    fontSize: Fonts.md,
    color: Colors.gray700,
    lineHeight: 20,
  },
  reviewsPlaceholder: {
    padding: Spacing.xl,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: Fonts.md,
    color: Colors.gray500,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  placeholderSubtext: {
    fontSize: Fonts.sm,
    color: Colors.gray400,
    marginTop: Spacing.xs,
  },
});
