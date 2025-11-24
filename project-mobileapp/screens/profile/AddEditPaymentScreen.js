import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import CustomAlert from '../../components/CustomAlert';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function AddEditPaymentScreen({ route, navigation }) {
  const { paymentId, payment } = route.params || {};
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();

  const isEditMode = !!paymentId;

  useEffect(() => {
    if (payment) {
      setCardholderName(payment.cardholderName || '');
      setCardNumber('•••• •••• •••• ' + payment.lastFourDigits);
      // Format existing expiry as MM/YY
      if (payment.expiryMonth && payment.expiryYear) {
        const yy = payment.expiryYear.toString().slice(-2);
        setExpiry(`${payment.expiryMonth}/${yy}`);
      }
      setIsDefault(payment.isDefault || false);
    }
  }, [payment]);

  const formatCardNumber = (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    // Add space every 4 digits
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted;
  };

  const formatExpiry = (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    
    if (cleaned.length >= 2) {
      // Add slash after MM
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const validateCardNumber = (number) => {
    const cleaned = number.replace(/\s/g, '');
    return /^\d{13,19}$/.test(cleaned);
  };

  const validateInputs = () => {
    if (!cardholderName.trim()) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter cardholder name',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    if (!isEditMode) {
      if (!validateCardNumber(cardNumber)) {
        showAlert({
          type: 'error',
          title: 'Validation Error',
          message: 'Please enter a valid card number (13-19 digits)',
          buttons: [{ text: 'OK', onPress: hideAlert }],
        });
        return false;
      }
    }

    // Validate expiry date (MM/YY format)
    if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry)) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter expiry date in MM/YY format',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    const [month, year] = expiry.split('/');
    const monthNum = parseInt(month);
    const yearNum = parseInt('20' + year); // Convert YY to YYYY

    // Validate month (01-12)
    if (monthNum < 1 || monthNum > 12) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter a valid month (01-12)',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    // Check if card is expired (compare year and month)
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11

    if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Card is expired',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    try {
      const lastFour = isEditMode 
        ? payment.lastFourDigits 
        : cardNumber.replace(/\s/g, '').slice(-4);

      // Parse expiry date
      const [month, year] = expiry.split('/');
      const fullYear = '20' + year; // Convert YY to YYYY

      const paymentData = {
        userId: user.uid,
        cardholderName: cardholderName.trim(),
        lastFourDigits: lastFour,
        expiryMonth: month,
        expiryYear: fullYear,
        isDefault,
        updatedAt: new Date(),
      };

      if (isEditMode) {
        await updateDoc(doc(db, 'paymentMethods', paymentId), paymentData);
      } else {
        paymentData.createdAt = new Date();
        await addDoc(collection(db, 'paymentMethods'), paymentData);
      }

      showAlert({
        type: 'success',
        title: 'Success',
        message: `Payment method ${isEditMode ? 'updated' : 'added'} successfully`,
        buttons: [
          {
            text: 'OK',
            style: 'primary',
            onPress: () => {
              hideAlert();
              navigation.goBack();
            },
          },
        ],
      });
    } catch (error) {
      console.error('Error saving payment method:', error);
      showAlert({
        type: 'error',
        title: 'Error',
        message: `Failed to ${isEditMode ? 'update' : 'add'} payment method. Please try again.`,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          {/* Security Notice */}
          <View style={styles.securityNotice}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.success} />
            <Text style={styles.securityText}>
              Your payment information is encrypted and secure. We never store your full card number.
            </Text>
          </View>

          <View style={styles.formSection}>
            {/* Cardholder Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Cardholder Name *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={cardholderName}
                  onChangeText={setCardholderName}
                  placeholder="Name on card"
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Card Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Card Number *</Text>
              <View style={[styles.inputContainer, isEditMode && styles.inputDisabled]}>
                <Ionicons name="card-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, isEditMode && styles.inputDisabledText]}
                  value={cardNumber}
                  onChangeText={(text) => setCardNumber(formatCardNumber(text))}
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor={Colors.placeholder}
                  keyboardType="number-pad"
                  maxLength={19}
                  editable={!isEditMode}
                />
                {isEditMode && <Ionicons name="lock-closed-outline" size={16} color={Colors.textSecondary} />}
              </View>
              {isEditMode && (
                <Text style={styles.helperText}>Card number cannot be changed</Text>
              )}
            </View>

            {/* Expiry Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Expiry Date *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="calendar-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={expiry}
                  onChangeText={(text) => setExpiry(formatExpiry(text))}
                  placeholder="MM/YY"
                  placeholderTextColor={Colors.placeholder}
                  keyboardType="number-pad"
                  maxLength={5}
                />
              </View>
              <Text style={styles.helperText}>Enter expiry date in MM/YY format</Text>
            </View>

            {/* Set as Default */}
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setIsDefault(!isDefault)}
            >
              <Ionicons
                name={isDefault ? 'checkbox' : 'square-outline'}
                size={24}
                color={isDefault ? Colors.primary : Colors.textSecondary}
              />
              <Text style={styles.checkboxLabel}>Set as default payment method</Text>
            </TouchableOpacity>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color={Colors.white} />
                <Text style={styles.saveButtonText}>
                  {isEditMode ? 'Update Payment Method' : 'Add Payment Method'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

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
  content: {
    padding: Spacing.lg,
  },
  securityNotice: {
    flexDirection: 'row',
    backgroundColor: `${Colors.success}15`,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  securityText: {
    flex: 1,
    fontSize: Fonts.sm,
    color: Colors.success,
    lineHeight: 20,
  },
  formSection: {
    gap: Spacing.lg,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  rowGroup: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  label: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.md,
    fontSize: Fonts.md,
    color: Colors.text,
  },
  inputDisabled: {
    backgroundColor: Colors.background,
  },
  inputDisabledText: {
    color: Colors.textSecondary,
  },
  helperText: {
    fontSize: Fonts.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  checkboxLabel: {
    fontSize: Fonts.md,
    color: Colors.text,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.white,
  },
});
