import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import OrderService from '../../services/OrderService';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function CheckoutScreen({ navigation }) {
  const { cartItems, getSubtotal, getTax, getShipping, getTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [loadingSavedData, setLoadingSavedData] = useState(true);

  // Saved addresses and payment methods
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [savedPayments, setSavedPayments] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);

  // Shipping information
  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
  });

  // Payment information
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
  });

  const provinces = [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick',
    'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon'
  ];

  useEffect(() => {
    loadSavedData();
  }, []);

  const loadSavedData = async () => {
    try {
      setLoadingSavedData(true);

      // Load saved addresses
      const addressesQuery = query(
        collection(db, 'addresses'),
        where('userId', '==', user.uid)
      );
      const addressesSnapshot = await getDocs(addressesQuery);
      const addressesList = addressesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by default first
      addressesList.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
      setSavedAddresses(addressesList);

      // Load saved payment methods
      const paymentsQuery = query(
        collection(db, 'paymentMethods'),
        where('userId', '==', user.uid)
      );
      const paymentsSnapshot = await getDocs(paymentsQuery);
      const paymentsList = paymentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by default first
      paymentsList.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
      setSavedPayments(paymentsList);

      // Auto-select default address if exists
      const defaultAddress = addressesList.find(addr => addr.isDefault);
      if (defaultAddress) {
        handleSelectAddress(defaultAddress);
      }

      // Auto-select default payment if exists
      const defaultPayment = paymentsList.find(pm => pm.isDefault);
      if (defaultPayment) {
        handleSelectPayment(defaultPayment);
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    } finally {
      setLoadingSavedData(false);
    }
  };

  const handleSelectAddress = (address) => {
    setSelectedAddressId(address.id);
    setShippingInfo({
      fullName: address.fullName || '',
      phone: address.phone || '',
      address: address.address || '',
      city: address.city || '',
      province: address.province || '',
      postalCode: address.postalCode || '',
    });
  };

  const handleSelectPayment = (payment) => {
    setSelectedPaymentId(payment.id);
    setPaymentInfo({
      cardNumber: '•••• •••• •••• ' + payment.lastFourDigits,
      expiryDate: `${payment.expiryMonth}/${payment.expiryYear.toString().slice(-2)}`,
      cvv: '',
      cardName: payment.cardholderName || '',
    });
  };

  const validateShipping = () => {
    const { fullName, phone, address, city, province, postalCode } = shippingInfo;
    
    if (!fullName.trim()) {
      showAlert({
        type: 'error',
        title: 'Required Field',
        message: 'Please enter your full name',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!phone.trim() || phone.length < 10) {
      showAlert({
        type: 'error',
        title: 'Invalid Phone',
        message: 'Please enter a valid phone number',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!address.trim()) {
      showAlert({
        type: 'error',
        title: 'Required Field',
        message: 'Please enter your address',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!city.trim()) {
      showAlert({
        type: 'error',
        title: 'Required Field',
        message: 'Please enter your city',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!province.trim()) {
      showAlert({
        type: 'error',
        title: 'Required Field',
        message: 'Please select your province',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!postalCode.trim() || !/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(postalCode)) {
      showAlert({
        type: 'error',
        title: 'Invalid Postal Code',
        message: 'Please enter a valid Canadian postal code (e.g., A1A 1A1)',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    
    return true;
  };

  const validatePayment = () => {
    const { cardNumber, expiryDate, cvv, cardName } = paymentInfo;
    
    // For saved payment methods, card number might be masked (e.g., •••• •••• •••• 1234)
    const isSavedPayment = cardNumber.includes('•');
    
    if (!isSavedPayment && (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length !== 16)) {
      showAlert({
        type: 'error',
        title: 'Invalid Card Number',
        message: 'Please enter a valid 16-digit card number',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!expiryDate.trim() || !/^\d{2}\/\d{2}$/.test(expiryDate)) {
      showAlert({
        type: 'error',
        title: 'Invalid Expiry Date',
        message: 'Please enter expiry date in MM/YY format',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!cvv || !cvv.trim() || !/^\d{3,4}$/.test(cvv.trim())) {
      showAlert({
        type: 'error',
        title: 'Invalid CVV',
        message: 'Please enter a valid CVV (3-4 digits required)',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    if (!cardName.trim()) {
      showAlert({
        type: 'error',
        title: 'Required Field',
        message: 'Please enter the name on card',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
      return false;
    }
    
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      // Order summary - just proceed
      setCurrentStep(2);
    } else if (currentStep === 2) {
      // Validate shipping info
      if (validateShipping()) {
        setCurrentStep(3);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePlaceOrder = async () => {
    if (!validatePayment()) return;

    setProcessing(true);

    try {
      // Create order in Firestore
      const orderData = {
        userId: user.uid,
        userEmail: user.email,
        items: cartItems.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        subtotal: getSubtotal(),
        tax: getTax(),
        shipping: getShipping(),
        total: getTotal(),
        shippingAddress: shippingInfo,
        paymentMethod: {
          lastFourDigits: paymentInfo.cardNumber.slice(-4),
          cardholderName: paymentInfo.cardName,
        },
        status: 'pending',
        createdAt: new Date(),
      };

      const { orderId, orderNumber } = await OrderService.createOrder(orderData);

      // Deduct stock for each item
      await OrderService.deductStock(cartItems);

      // Clear cart
      clearCart();

      // Navigate to confirmation with both orderId and orderNumber
      navigation.replace('OrderConfirmation', { orderId, orderNumber });
    } catch (error) {
      console.error('Order error:', error);
      showAlert({
        type: 'error',
        title: 'Order Failed',
        message: 'Failed to place order. Please try again.',
        buttons: [{ text: 'OK', style: 'cancel' }],
      });
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\s/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    setPaymentInfo({ ...paymentInfo, cardNumber: formatted });
  };

  const formatExpiryDate = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      const formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
      setPaymentInfo({ ...paymentInfo, expiryDate: formatted });
    } else {
      setPaymentInfo({ ...paymentInfo, expiryDate: cleaned });
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3].map((step) => (
        <View key={step} style={styles.stepItem}>
          <View
            style={[
              styles.stepCircle,
              currentStep >= step && styles.stepCircleActive,
            ]}
          >
            <Text
              style={[
                styles.stepNumber,
                currentStep >= step && styles.stepNumberActive,
              ]}
            >
              {step}
            </Text>
          </View>
          <Text style={styles.stepLabel}>
            {step === 1 ? 'Summary' : step === 2 ? 'Shipping' : 'Payment'}
          </Text>
          {step < 3 && <View style={styles.stepLine} />}
        </View>
      ))}
    </View>
  );

  const renderOrderSummary = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Order Summary</Text>
      
      {cartItems.map((item) => (
        <View key={item.id} style={styles.summaryItem}>
          <Image source={{ uri: item.image }} style={styles.summaryImage} />
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.summaryQuantity}>Qty: {item.quantity}</Text>
          </View>
          <Text style={styles.summaryPrice}>
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
        </View>
      ))}

      <View style={styles.summaryTotals}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${getSubtotal().toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tax (13% HST)</Text>
          <Text style={styles.summaryValue}>${getTax().toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={styles.summaryValue}>
            {getShipping() === 0 ? 'FREE' : `$${getShipping().toFixed(2)}`}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.summaryTotal]}>
          <Text style={styles.summaryTotalLabel}>Total</Text>
          <Text style={styles.summaryTotalValue}>${getTotal().toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );

  const renderShippingForm = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Shipping Information</Text>

      {/* Saved Addresses Section */}
      {savedAddresses.length > 0 && (
        <View style={styles.savedSection}>
          <Text style={styles.savedSectionTitle}>Saved Addresses</Text>
          {savedAddresses.map((address) => (
            <TouchableOpacity
              key={address.id}
              style={[
                styles.savedCard,
                selectedAddressId === address.id && styles.savedCardSelected
              ]}
              onPress={() => handleSelectAddress(address)}
            >
              <View style={styles.savedCardHeader}>
                <View style={styles.radioButton}>
                  {selectedAddressId === address.id && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
                <View style={styles.savedCardContent}>
                  <Text style={styles.savedCardName}>{address.fullName}</Text>
                  <Text style={styles.savedCardDetails}>
                    {address.address}, {address.city}, {address.province} {address.postalCode}
                  </Text>
                  {address.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
          <Text style={styles.savedSectionDivider}>Or enter new address</Text>
        </View>
      )}

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Full Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="John Doe"
          value={shippingInfo.fullName}
          onChangeText={(text) => setShippingInfo({ ...shippingInfo, fullName: text })}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="123-456-7890"
          value={shippingInfo.phone}
          onChangeText={(text) => setShippingInfo({ ...shippingInfo, phone: text })}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Address *</Text>
        <TextInput
          style={styles.input}
          placeholder="123 Main Street"
          value={shippingInfo.address}
          onChangeText={(text) => setShippingInfo({ ...shippingInfo, address: text })}
        />
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.md }]}>
          <Text style={styles.inputLabel}>City *</Text>
          <TextInput
            style={styles.input}
            placeholder="Toronto"
            value={shippingInfo.city}
            onChangeText={(text) => setShippingInfo({ ...shippingInfo, city: text })}
          />
        </View>

        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.inputLabel}>Province *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ontario"
            value={shippingInfo.province}
            onChangeText={(text) => setShippingInfo({ ...shippingInfo, province: text })}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Postal Code *</Text>
        <TextInput
          style={styles.input}
          placeholder="A1A 1A1"
          value={shippingInfo.postalCode}
          onChangeText={(text) => setShippingInfo({ ...shippingInfo, postalCode: text.toUpperCase() })}
          autoCapitalize="characters"
          maxLength={7}
        />
      </View>
    </View>
  );

  const renderPaymentForm = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Payment Information</Text>

      {/* Saved Payment Methods Section */}
      {savedPayments.length > 0 && (
        <View style={styles.savedSection}>
          <Text style={styles.savedSectionTitle}>Saved Payment Methods</Text>
          {savedPayments.map((payment) => (
            <TouchableOpacity
              key={payment.id}
              style={[
                styles.savedCard,
                selectedPaymentId === payment.id && styles.savedCardSelected
              ]}
              onPress={() => handleSelectPayment(payment)}
            >
              <View style={styles.savedCardHeader}>
                <View style={styles.radioButton}>
                  {selectedPaymentId === payment.id && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
                <View style={styles.savedCardContent}>
                  <Text style={styles.savedCardName}>{payment.cardholderName}</Text>
                  <Text style={styles.savedCardDetails}>
                    •••• {payment.lastFourDigits} | Exp: {payment.expiryMonth}/{payment.expiryYear.toString().slice(-2)}
                  </Text>
                  {payment.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
          <Text style={styles.savedSectionDivider}>Or enter new card</Text>
        </View>
      )}

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Card Number *</Text>
        <TextInput
          style={[styles.input, selectedPaymentId && styles.inputDisabled]}
          placeholder="1234 5678 9012 3456"
          value={paymentInfo.cardNumber}
          onChangeText={formatCardNumber}
          keyboardType="number-pad"
          maxLength={19}
          editable={!selectedPaymentId}
        />
        {selectedPaymentId && (
          <Text style={styles.helperText}>Using saved payment method</Text>
        )}
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.md }]}>
          <Text style={styles.inputLabel}>Expiry Date *</Text>
          <TextInput
            style={[styles.input, selectedPaymentId && styles.inputDisabled]}
            placeholder="MM/YY"
            value={paymentInfo.expiryDate}
            onChangeText={formatExpiryDate}
            keyboardType="number-pad"
            maxLength={5}
            editable={!selectedPaymentId}
          />
        </View>

        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.inputLabel}>CVV *</Text>
          <TextInput
            style={styles.input}
            placeholder="123"
            value={paymentInfo.cvv}
            onChangeText={(text) => setPaymentInfo({ ...paymentInfo, cvv: text })}
            keyboardType="number-pad"
            maxLength={4}
            secureTextEntry
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Name on Card *</Text>
        <TextInput
          style={[styles.input, selectedPaymentId && styles.inputDisabled]}
          placeholder="John Doe"
          value={paymentInfo.cardName}
          onChangeText={(text) => setPaymentInfo({ ...paymentInfo, cardName: text })}
          editable={!selectedPaymentId}
        />
      </View>

      <View style={styles.secureNote}>
        <Ionicons name="shield-checkmark" size={20} color={Colors.success} />
        <Text style={styles.secureText}>
          Your payment information is secure and encrypted
        </Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        buttons={alertConfig.buttons}
        onClose={hideAlert}
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderStepIndicator()}
        
        {currentStep === 1 && renderOrderSummary()}
        {currentStep === 2 && renderShippingForm()}
        {currentStep === 3 && renderPaymentForm()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleBack}
            disabled={processing}
          >
            <Ionicons name="arrow-back" size={20} color={Colors.primary} />
            <Text style={styles.buttonSecondaryText}>Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            styles.buttonPrimary,
            currentStep === 1 && styles.buttonFull,
            processing && styles.buttonDisabled,
          ]}
          onPress={currentStep === 3 ? handlePlaceOrder : handleNext}
          disabled={processing}
        >
          <Text style={styles.buttonPrimaryText}>
            {processing
              ? 'Processing...'
              : currentStep === 3
              ? 'Place Order'
              : 'Next'}
          </Text>
          {!processing && currentStep < 3 && (
            <Ionicons name="arrow-forward" size={20} color={Colors.white} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  stepCircleActive: {
    backgroundColor: Colors.primary,
  },
  stepNumber: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.mediumGray,
  },
  stepNumberActive: {
    color: Colors.white,
  },
  stepLabel: {
    fontSize: Fonts.xs,
    color: Colors.darkGray,
    marginTop: Spacing.xs,
  },
  stepLine: {
    position: 'absolute',
    top: 20,
    left: '50%',
    right: -50,
    height: 2,
    backgroundColor: Colors.lightGray,
    zIndex: -1,
  },
  stepContent: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Fonts.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  summaryImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.md,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryName: {
    fontSize: Fonts.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  summaryQuantity: {
    fontSize: Fonts.sm,
    color: Colors.mediumGray,
  },
  summaryPrice: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
  },
  summaryTotals: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 2,
    borderTopColor: Colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Fonts.md,
    color: Colors.darkGray,
  },
  summaryValue: {
    fontSize: Fonts.md,
    color: Colors.text,
  },
  summaryTotal: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  summaryTotalLabel: {
    fontSize: Fonts.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  summaryTotalValue: {
    fontSize: Fonts.lg,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  savedSection: {
    marginBottom: Spacing.xl,
  },
  savedSectionTitle: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  savedCard: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.white,
  },
  savedCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}05`,
  },
  savedCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    marginRight: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  savedCardContent: {
    flex: 1,
  },
  savedCardName: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  savedCardDetails: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  defaultBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.xs,
  },
  defaultText: {
    fontSize: Fonts.xs,
    fontWeight: '600',
    color: Colors.white,
  },
  savedSectionDivider: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginVertical: Spacing.md,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Fonts.md,
    color: Colors.text,
    backgroundColor: Colors.white,
  },
  inputDisabled: {
    backgroundColor: Colors.background,
    color: Colors.textSecondary,
  },
  helperText: {
    fontSize: Fonts.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
  },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  secureText: {
    fontSize: Fonts.sm,
    color: Colors.success,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.md,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonFull: {
    flex: 1,
  },
  buttonPrimary: {
    backgroundColor: Colors.primary,
  },
  buttonSecondary: {
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  buttonPrimaryText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.white,
  },
  buttonSecondaryText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
