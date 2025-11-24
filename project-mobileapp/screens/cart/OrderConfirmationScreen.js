import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function OrderConfirmationScreen({ route, navigation }) {
  const { orderId, orderNumber } = route.params;

  const handleContinueShopping = () => {
    // Navigate to Products tab in the parent tab navigator
    navigation.getParent()?.navigate('Products');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.successIcon}>
        <Ionicons name="checkmark-circle" size={100} color={Colors.success} />
      </View>

      <Text style={styles.title}>Order Placed Successfully!</Text>
      <Text style={styles.subtitle}>
        Thank you for your purchase. Your order has been confirmed.
      </Text>

      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <Text style={styles.orderLabel}>Order Number</Text>
          <Text style={styles.orderNumber}>{orderNumber}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons name="mail-outline" size={24} color={Colors.primary} />
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>Order Confirmation</Text>
            <Text style={styles.infoDescription}>
              A confirmation email has been sent to your email address
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={24} color={Colors.primary} />
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>Estimated Delivery</Text>
            <Text style={styles.infoDescription}>
              3-5 business days
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="cube-outline" size={24} color={Colors.primary} />
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>Track Your Order</Text>
            <Text style={styles.infoDescription}>
              You can track your order status in the Profile tab
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={handleContinueShopping}
        >
          <Ionicons name="storefront-outline" size={20} color={Colors.white} />
          <Text style={styles.buttonPrimaryText}>Continue Shopping</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buttonSecondary}
          onPress={() => {
            // Navigate directly to the specific order details using orderId
            navigation.getParent()?.navigate('Profile', {
              screen: 'OrderDetails',
              params: { orderId },
            });
          }}
        >
          <Ionicons name="receipt-outline" size={20} color={Colors.primary} />
          <Text style={styles.buttonSecondaryText}>View Order Details</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.supportCard}>
        <Ionicons name="headset-outline" size={24} color={Colors.darkGray} />
        <View style={styles.supportText}>
          <Text style={styles.supportTitle}>Need Help?</Text>
          <Text style={styles.supportDescription}>
            Contact our support team if you have any questions
          </Text>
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
  content: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  successIcon: {
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Fonts.xxl,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: Fonts.md,
    color: Colors.darkGray,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  orderCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  orderHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  orderLabel: {
    fontSize: Fonts.sm,
    color: Colors.mediumGray,
    marginBottom: Spacing.xs,
  },
  orderNumber: {
    fontSize: Fonts.xl,
    fontWeight: 'bold',
    color: Colors.primary,
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  infoText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  infoTitle: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  infoDescription: {
    fontSize: Fonts.sm,
    color: Colors.darkGray,
    lineHeight: 20,
  },
  actions: {
    width: '100%',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  buttonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonPrimaryText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.white,
  },
  buttonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.primary,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonSecondaryText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.primary,
  },
  supportCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  supportText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  supportTitle: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  supportDescription: {
    fontSize: Fonts.sm,
    color: Colors.darkGray,
  },
});
