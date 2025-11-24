import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import CustomAlert from '../../components/CustomAlert';
import RatingModal from '../../components/RatingModal';
import RatingService from '../../services/RatingService';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function OrderDetailsScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();

  useEffect(() => {
    loadOrderDetails();
  }, [orderId]);

  useEffect(() => {
    if (order && user) {
      loadRatings();
    }
  }, [order, user]);

  const loadRatings = async () => {
    if (!order?.items) return;

    try {
      const ratingsData = {};
      for (const item of order.items) {
        const rating = await RatingService.getUserRating(
          user.uid,
          item.productId,
          orderId
        );
        if (rating) {
          ratingsData[item.productId] = rating;
        }
      }
      setRatings(ratingsData);
    } catch (error) {
      console.error('Error loading ratings:', error);
    }
  };

  const loadOrderDetails = async () => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    try {
      // Set up real-time listener for order updates
      const orderRef = doc(db, 'orders', orderId);
      
      const unsubscribe = onSnapshot(
        orderRef,
        (orderDoc) => {
          if (orderDoc.exists()) {
            setOrder({
              id: orderDoc.id,
              ...orderDoc.data(),
              createdAt: orderDoc.data().createdAt?.toDate(),
            });
          } else {
            setOrder(null);
          }
          setLoading(false);
        },
        (error) => {
          console.error('Error loading order:', error);
          showAlert({
            type: 'error',
            title: 'Error',
            message: 'Failed to load order details',
            buttons: [{ text: 'OK', onPress: hideAlert }],
          });
          setLoading(false);
        }
      );

      // Cleanup listener on unmount
      return () => unsubscribe();
    } catch (error) {
      console.error('Error setting up order listener:', error);
      showAlert({
        type: 'error',
        title: 'Error',
        message: 'Failed to load order details',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      setLoading(false);
    }
  };

  const handleReorder = () => {
    if (!order?.items) return;
    
    order.items.forEach(item => {
      addToCart({
        id: item.productId,
        name: item.name,
        price: item.price,
        images: [item.image || item.imageUrl], // Cart expects images array
        stock: 100, // Default stock for reorder
      }, item.quantity);
    });

    showAlert({
      type: 'success',
      title: 'Added to Cart',
      message: `${order.items.length} items added to your cart`,
      buttons: [
        { 
          text: 'Continue Shopping', 
          onPress: () => { 
            hideAlert(); 
            navigation.getParent()?.navigate('Products'); 
          } 
        },
        { 
          text: 'View Cart', 
          style: 'primary', 
          onPress: () => { 
            hideAlert(); 
            navigation.getParent()?.navigate('Cart'); 
          } 
        },
      ],
    });
  };

  const handleRateProduct = (item) => {
    setSelectedProduct(item);
    setRatingModalVisible(true);
  };

  const handleSubmitRating = async (rating, review) => {
    if (!selectedProduct) return;

    try {
      await RatingService.addRating(
        user.uid,
        selectedProduct.productId,
        orderId,
        rating,
        review
      );

      showAlert({
        type: 'success',
        title: 'Thank You!',
        message: 'Your rating has been submitted successfully.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });

      // Reload ratings
      await loadRatings();
    } catch (error) {
      console.error('Error submitting rating:', error);
      showAlert({
        type: 'error',
        title: 'Error',
        message: 'Failed to submit rating. Please try again.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: Colors.warning,
      processing: Colors.info,
      shipped: Colors.primary,
      delivered: Colors.success,
      cancelled: Colors.danger,
    };
    return statusColors[status] || Colors.textSecondary;
  };

  const getStatusIcon = (status) => {
    const statusIcons = {
      pending: 'time-outline',
      processing: 'hourglass-outline',
      shipped: 'airplane-outline',
      delivered: 'checkmark-circle-outline',
      cancelled: 'close-circle-outline',
    };
    return statusIcons[status] || 'help-circle-outline';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textSecondary} />
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container}>
        {/* Order Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.orderTitleContainer}>
              <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
              {
              // <View style={styles.liveBadge}>
              //   <View style={styles.liveDot} />
              //   <Text style={styles.liveText}>Live</Text>
              // </View>
              }
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(order.status)}33` }]}>
              <Ionicons name={getStatusIcon(order.status)} size={16} color={getStatusColor(order.status)} />
              <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Text>
            </View>
          </View>
          <Text style={styles.orderDate}>
            {order.createdAt?.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>

        {/* Items Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items ({order.items?.length || 0})</Text>
          <View style={styles.card}>
            {order.items?.map((item, index) => (
              <View key={index}>
                <View style={styles.itemRow}>
                  <Image
                    source={{ uri: item.image || item.imageUrl }}
                    style={styles.itemImage}
                    resizeMode="cover"
                  />
                  <View style={styles.itemDetails}>
                    <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                    {ratings[item.productId] && (
                      <View style={styles.ratingDisplay}>
                        <Text style={styles.ratingText}>
                          ⭐ {ratings[item.productId].rating}/5
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.itemRightColumn}>
                    <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
                    {order.status === 'delivered' && (
                      <TouchableOpacity
                        style={[
                          styles.rateButton,
                          ratings[item.productId] && styles.rateButtonRated,
                        ]}
                        onPress={() => handleRateProduct(item)}
                      >
                        <Ionicons
                          name={ratings[item.productId] ? 'star' : 'star-outline'}
                          size={16}
                          color={ratings[item.productId] ? Colors.warning : Colors.primary}
                        />
                        <Text style={[
                          styles.rateButtonText,
                          ratings[item.productId] && styles.rateButtonTextRated,
                        ]}>
                          {ratings[item.productId] ? 'Edit' : 'Rate'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                {index < order.items.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Shipping Address Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.card}>
            <View style={styles.addressRow}>
              <Ionicons name="location-outline" size={20} color={Colors.primary} style={styles.addressIcon} />
              <View style={styles.addressDetails}>
                <Text style={styles.addressName}>{order.shippingAddress?.fullName}</Text>
                <Text style={styles.addressText}>{order.shippingAddress?.address}</Text>
                <Text style={styles.addressText}>
                  {order.shippingAddress?.city}, {order.shippingAddress?.province}
                </Text>
                <Text style={styles.addressText}>{order.shippingAddress?.postalCode}</Text>
                {order.shippingAddress?.phone && (
                  <Text style={styles.addressText}>{order.shippingAddress.phone}</Text>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Payment Method Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.card}>
            <View style={styles.paymentRow}>
              <Ionicons name="card-outline" size={20} color={Colors.primary} style={styles.paymentIcon} />
              <View>
                <Text style={styles.paymentText}>
                  •••• {order.paymentMethod?.lastFourDigits || order.paymentMethod?.cardLast4 || '****'}
                </Text>
                {(order.paymentMethod?.cardholderName || order.paymentMethod?.cardName) && (
                  <Text style={styles.paymentSubtext}>
                    {order.paymentMethod?.cardholderName || order.paymentMethod?.cardName}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Order Summary Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.card}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${order.subtotal?.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (HST 13%)</Text>
              <Text style={styles.summaryValue}>${order.tax?.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>
                {order.shipping === 0 ? 'FREE' : `$${order.shipping?.toFixed(2)}`}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${order.total?.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Reorder Button */}
        <TouchableOpacity style={styles.reorderButton} onPress={handleReorder}>
          <Ionicons name="refresh-outline" size={20} color={Colors.white} />
          <Text style={styles.reorderButtonText}>Reorder Items</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <RatingModal
        visible={ratingModalVisible}
        onClose={() => {
          setRatingModalVisible(false);
          setSelectedProduct(null);
        }}
        onSubmit={handleSubmitRating}
        productName={selectedProduct?.name}
        productImage={selectedProduct?.image || selectedProduct?.imageUrl}
        existingRating={selectedProduct ? ratings[selectedProduct.productId]?.rating : null}
        existingReview={selectedProduct ? ratings[selectedProduct.productId]?.review : ''}
      />

      <CustomAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        buttons={alertConfig.buttons}
        onClose={hideAlert}
      />
    </>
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
  errorText: {
    marginTop: Spacing.md,
    fontSize: Fonts.md,
    color: Colors.textSecondary,
  },
  header: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  orderTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  orderNumber: {
    fontSize: Fonts.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${Colors.success}15`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  liveText: {
    fontSize: Fonts.xs,
    fontWeight: '600',
    color: Colors.success,
  },
  orderDate: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  statusText: {
    fontSize: Fonts.sm,
    fontWeight: '600',
  },
  section: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Fonts.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.border,
  },
  itemDetails: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  itemName: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  itemQuantity: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  ratingDisplay: {
    marginTop: Spacing.xs,
  },
  ratingText: {
    fontSize: Fonts.sm,
    color: Colors.warning,
    fontWeight: '600',
  },
  itemRightColumn: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  itemPrice: {
    fontSize: Fonts.md,
    fontWeight: '700',
    color: Colors.text,
  },
  rateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    backgroundColor: `${Colors.primary}15`,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  rateButtonRated: {
    backgroundColor: `${Colors.warning}15`,
    borderColor: Colors.warning,
  },
  rateButtonText: {
    fontSize: Fonts.xs,
    fontWeight: '600',
    color: Colors.primary,
  },
  rateButtonTextRated: {
    color: Colors.warning,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  addressRow: {
    flexDirection: 'row',
  },
  addressIcon: {
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  addressDetails: {
    flex: 1,
  },
  addressName: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  addressText: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    marginRight: Spacing.sm,
  },
  paymentText: {
    fontSize: Fonts.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  paymentSubtext: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Fonts.md,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: Fonts.md,
    color: Colors.text,
  },
  totalLabel: {
    fontSize: Fonts.lg,
    fontWeight: '700',
    color: Colors.text,
  },
  totalValue: {
    fontSize: Fonts.lg,
    fontWeight: '700',
    color: Colors.primary,
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  reorderButtonText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.white,
  },
  bottomSpacing: {
    height: Spacing.xl,
  },
});
