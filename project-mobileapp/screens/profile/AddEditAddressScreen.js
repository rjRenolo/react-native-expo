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
import { Picker } from '@react-native-picker/picker';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import CustomAlert from '../../components/CustomAlert';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

const CANADIAN_PROVINCES = [
  { label: 'Select Province', value: '' },
  { label: 'Alberta', value: 'AB' },
  { label: 'British Columbia', value: 'BC' },
  { label: 'Manitoba', value: 'MB' },
  { label: 'New Brunswick', value: 'NB' },
  { label: 'Newfoundland and Labrador', value: 'NL' },
  { label: 'Northwest Territories', value: 'NT' },
  { label: 'Nova Scotia', value: 'NS' },
  { label: 'Nunavut', value: 'NU' },
  { label: 'Ontario', value: 'ON' },
  { label: 'Prince Edward Island', value: 'PE' },
  { label: 'Quebec', value: 'QC' },
  { label: 'Saskatchewan', value: 'SK' },
  { label: 'Yukon', value: 'YT' },
];

export default function AddEditAddressScreen({ route, navigation }) {
  const { addressId, address } = route.params || {};
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();

  const isEditMode = !!addressId;

  useEffect(() => {
    if (address) {
      setFullName(address.fullName || '');
      setAddressLine(address.address || '');
      setCity(address.city || '');
      setProvince(address.province || '');
      setPostalCode(address.postalCode || '');
      setPhone(address.phone || '');
      setIsDefault(address.isDefault || false);
    }
  }, [address]);

  const validatePostalCode = (code) => {
    // Canadian postal code format: A1A 1A1
    const regex = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
    return regex.test(code);
  };

  const validateInputs = () => {
    if (!fullName.trim()) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter full name',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    if (!addressLine.trim()) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter street address',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    if (!city.trim()) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter city',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    if (!province.trim()) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter province',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    if (!validatePostalCode(postalCode)) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter a valid Canadian postal code (e.g., A1A 1A1)',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return false;
    }

    if (phone && !/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter a valid 10-digit phone number',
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
      const addressData = {
        userId: user.uid,
        fullName: fullName.trim(),
        address: addressLine.trim(),
        city: city.trim(),
        province: province.trim(),
        postalCode: postalCode.trim().toUpperCase(),
        phone: phone.trim(),
        isDefault,
        updatedAt: new Date(),
      };

      if (isEditMode) {
        await updateDoc(doc(db, 'addresses', addressId), addressData);
      } else {
        addressData.createdAt = new Date();
        await addDoc(collection(db, 'addresses'), addressData);
      }

      showAlert({
        type: 'success',
        title: 'Success',
        message: `Address ${isEditMode ? 'updated' : 'added'} successfully`,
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
      console.error('Error saving address:', error);
      showAlert({
        type: 'error',
        title: 'Error',
        message: `Failed to ${isEditMode ? 'update' : 'add'} address. Please try again.`,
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
          <View style={styles.formSection}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter full name"
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Address Line */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Street Address *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="home-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={addressLine}
                  onChangeText={setAddressLine}
                  placeholder="Enter street address"
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* City */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>City *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="business-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={city}
                  onChangeText={setCity}
                  placeholder="Enter city"
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Province */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Province *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="map-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={province}
                  onChangeText={setProvince}
                  placeholder="Enter province"
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Postal Code */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Postal Code *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="navigate-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={postalCode}
                  onChangeText={setPostalCode}
                  placeholder="A1A 1A1"
                  placeholderTextColor={Colors.placeholder}
                  autoCapitalize="characters"
                  maxLength={7}
                />
              </View>
            </View>

            {/* Phone */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="call-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="(123) 456-7890"
                  placeholderTextColor={Colors.placeholder}
                  keyboardType="phone-pad"
                  maxLength={14}
                />
              </View>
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
              <Text style={styles.checkboxLabel}>Set as default shipping address</Text>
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
                  {isEditMode ? 'Update Address' : 'Add Address'}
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
  formSection: {
    gap: Spacing.lg,
  },
  inputGroup: {
    gap: Spacing.xs,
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
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 50,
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
  picker: {
    flex: 1,
    height: 50,
    color: Colors.text,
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
