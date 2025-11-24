import React, { useState } from 'react';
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
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { auth } from '../../services/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import CustomAlert from '../../components/CustomAlert';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function ChangePasswordScreen({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    
    return {
      isValid: minLength && hasUpperCase && hasLowerCase && hasNumber,
      minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumber,
    };
  };

  const handleChangePassword = async () => {
    // Validate inputs
    if (!currentPassword) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter your current password',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (!newPassword) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter a new password',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      showAlert({
        type: 'error',
        title: 'Weak Password',
        message: 'Password must be at least 8 characters with uppercase, lowercase, and number',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'New password and confirmation do not match',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (currentPassword === newPassword) {
      showAlert({
        type: 'warning',
        title: 'Same Password',
        message: 'New password must be different from current password',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    setLoading(true);
    try {
      // Get current Firebase Auth user
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Reauthenticate user with current password
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);

      // Update password
      await updatePassword(currentUser, newPassword);

      showAlert({
        type: 'success',
        title: 'Password Changed',
        message: 'Your password has been updated successfully',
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

      // Clear fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Error changing password:', error);
      let errorMessage = 'Failed to change password. Please try again.';
      
      if (error.code === 'auth/wrong-password') {
        errorMessage = 'Current password is incorrect';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'New password is too weak';
      } else if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'Please log out and log back in before changing your password';
      }

      showAlert({
        type: 'error',
        title: 'Error',
        message: errorMessage,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    } finally {
      setLoading(false);
    }
  };

  const passwordValidation = validatePassword(newPassword);

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color={Colors.info} />
            <Text style={styles.infoText}>
              For security, you'll need to enter your current password before setting a new one
            </Text>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            {/* Current Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Current Password *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Enter current password"
                  placeholderTextColor={Colors.placeholder}
                  secureTextEntry={!showCurrentPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                  <Ionicons
                    name={showCurrentPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* New Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="key-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Enter new password"
                  placeholderTextColor={Colors.placeholder}
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                  <Ionicons
                    name={showNewPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Password Strength Indicators */}
            {newPassword.length > 0 && (
              <View style={styles.strengthContainer}>
                <Text style={styles.strengthTitle}>Password Requirements:</Text>
                <View style={styles.strengthItem}>
                  <Ionicons
                    name={passwordValidation.minLength ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={passwordValidation.minLength ? Colors.success : Colors.textSecondary}
                  />
                  <Text style={[styles.strengthText, passwordValidation.minLength && styles.strengthTextValid]}>
                    At least 8 characters
                  </Text>
                </View>
                <View style={styles.strengthItem}>
                  <Ionicons
                    name={passwordValidation.hasUpperCase ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={passwordValidation.hasUpperCase ? Colors.success : Colors.textSecondary}
                  />
                  <Text style={[styles.strengthText, passwordValidation.hasUpperCase && styles.strengthTextValid]}>
                    One uppercase letter
                  </Text>
                </View>
                <View style={styles.strengthItem}>
                  <Ionicons
                    name={passwordValidation.hasLowerCase ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={passwordValidation.hasLowerCase ? Colors.success : Colors.textSecondary}
                  />
                  <Text style={[styles.strengthText, passwordValidation.hasLowerCase && styles.strengthTextValid]}>
                    One lowercase letter
                  </Text>
                </View>
                <View style={styles.strengthItem}>
                  <Ionicons
                    name={passwordValidation.hasNumber ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={passwordValidation.hasNumber ? Colors.success : Colors.textSecondary}
                  />
                  <Text style={[styles.strengthText, passwordValidation.hasNumber && styles.strengthTextValid]}>
                    One number
                  </Text>
                </View>
              </View>
            )}

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm New Password *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="key-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm new password"
                  placeholderTextColor={Colors.placeholder}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Ionicons
                    name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Change Password Button */}
          <TouchableOpacity
            style={[styles.changeButton, loading && styles.changeButtonDisabled]}
            onPress={handleChangePassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Ionicons name="shield-checkmark-outline" size={20} color={Colors.white} />
                <Text style={styles.changeButtonText}>Change Password</Text>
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: `${Colors.info}15`,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: Fonts.sm,
    color: Colors.info,
    lineHeight: 20,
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
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.md,
    fontSize: Fonts.md,
    color: Colors.text,
  },
  strengthContainer: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  strengthTitle: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  strengthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  strengthText: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  strengthTextValid: {
    color: Colors.success,
  },
  changeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  changeButtonDisabled: {
    opacity: 0.6,
  },
  changeButtonText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.white,
  },
});
