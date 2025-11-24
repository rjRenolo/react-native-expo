import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import WishlistService from '../../services/WishlistService';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';
import { formatPrice } from '../../utils/formatters';
import { Colors, Spacing } from '../../constants/theme';

export default function WishlistScreen({ navigation }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = WishlistService.listenToWishlist(user.uid, (items) => {
      setWishlistItems(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleRemoveFromWishlist = async (productId) => {
    try {
      await WishlistService.removeFromWishlist(user.uid, productId);
    } catch (error) {
      Alert.alert('Error', 'Failed to remove from wishlist');
    }
  };

  const handleMoveToCart = async (item) => {
    if (item.product.stock <= 0) {
      Alert.alert('Out of Stock', 'This product is currently out of stock');
      return;
    }

    try {
      addToCart(item.product, 1);
      await WishlistService.removeFromWishlist(user.uid, item.productId);
      Alert.alert('Success', 'Product moved to cart');
    } catch (error) {
      Alert.alert('Error', 'Failed to move to cart');
    }
  };

  const handleProductPress = (productId) => {
    navigation.navigate('ProductDetails', { productId });
  };

  if (loading) {
    return <LoadingState message="Loading wishlist..." />;
  }

  const renderWishlistItem = ({ item }) => {
    const product = item.product;
    const isOutOfStock = product.stock <= 0;

    return (
      <View style={styles.itemCard}>
        <TouchableOpacity
          style={styles.itemContent}
          onPress={() => handleProductPress(product.id)}
          activeOpacity={0.7}
        >
          <Image source={{ uri: product.image }} style={styles.productImage} />
          
          <View style={styles.productInfo}>
            <Text style={styles.productName} numberOfLines={2}>
              {product.name}
            </Text>
            
            <Text style={styles.category}>{product.category}</Text>
            
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            
            {isOutOfStock && (
              <View style={styles.outOfStockBadge}>
                <Text style={styles.outOfStockText}>Out of Stock</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.cartButton, isOutOfStock && styles.disabledButton]}
            onPress={() => handleMoveToCart(item)}
            disabled={isOutOfStock}
          >
            <Ionicons name="cart" size={18} color={Colors.white} />
            <Text style={styles.actionButtonText}>Move to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.removeButton]}
            onPress={() => handleRemoveFromWishlist(item.productId)}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return <LoadingState message="Loading wishlist..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Wishlist</Text>
        <Text style={styles.itemCount}>
          {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}
        </Text>
      </View>

      <FlatList
        data={wishlistItems}
        renderItem={renderWishlistItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          wishlistItems.length === 0 ? styles.emptyList : styles.list
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="Your Wishlist is Empty"
            message="Add products you love to your wishlist and shop them later!"
            buttonText="Start Shopping"
            onButtonPress={() => navigation.navigate('ProductsList')}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
    color: Colors.textLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  itemCount: {
    fontSize: 14,
    color: Colors.textLight,
  },
  list: {
    padding: Spacing.md,
  },
  emptyList: {
    flexGrow: 1,
  },
  itemCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  itemContent: {
    flexDirection: 'row',
    padding: Spacing.md,
  },
  productImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: Colors.border,
  },
  productInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    color: Colors.textLight,
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 4,
  },
  outOfStockBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  },
  outOfStockText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.sm,
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    gap: 6,
  },
  cartButton: {
    backgroundColor: Colors.primary,
  },
  disabledButton: {
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  removeButton: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.danger,
    flex: 0,
    paddingHorizontal: Spacing.md,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
});
