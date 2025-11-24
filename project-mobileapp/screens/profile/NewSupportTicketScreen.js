import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import SupportService from '../../services/SupportService';
import OrderService from '../../services/OrderService';
import CustomAlert from '../../components/CustomAlert';
import { Colors } from '../../constants/theme';

const NewSupportTicketScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderPicker, setShowOrderPicker] = useState(false);
  const [alert, setAlert] = useState({ visible: false });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const userOrders = await OrderService.getUserOrders(user.uid);
      // Sort by date, most recent first
      const sortedOrders = userOrders.sort((a, b) => {
        const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt?.seconds ? a.createdAt.seconds * 1000 : 0);
        const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt?.seconds ? b.createdAt.seconds * 1000 : 0);
        return bTime - aTime;
      });
      setOrders(sortedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setAlert({
        visible: true,
        type: 'warning',
        title: 'Note',
        message: 'Could not load your orders. You can still create a ticket without attaching an order.'
      });
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!subject.trim()) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Subject Required',
        message: 'Please enter a subject for your support ticket.'
      });
      return;
    }

    if (!message.trim()) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Message Required',
        message: 'Please enter your message.'
      });
      return;
    }

    setLoading(true);

    try {
      const ticketId = await SupportService.createTicket(
        user.uid,
        user.displayName || 'Anonymous',
        user.email,
        subject.trim(),
        message.trim(),
        selectedOrder?.id || null,
        selectedOrder?.orderNumber || null
      );

      setAlert({
        visible: true,
        type: 'success',
        title: 'Ticket Created',
        message: 'Your support ticket has been created. We\'ll respond shortly.',
        onClose: () => {
          setAlert({ visible: false });
          // Replace NewSupportTicket with SupportChat so back goes to Support list
          navigation.replace('SupportChat', { ticketId });
        }
      });
    } catch (error) {
      console.error('Error creating ticket:', error);
      setAlert({
        visible: true,
        type: 'error',
        title: 'Error',
        message: 'Failed to create support ticket. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Create Support Ticket</Text>
          <Text style={styles.headerSubtitle}>
            Describe your issue and we'll help you resolve it.
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Related Order (Optional)</Text>
            {loadingOrders ? (
              <View style={styles.orderPickerLoading}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.orderPickerLoadingText}>Loading your orders...</Text>
              </View>
            ) : orders.length > 0 ? (
              <>
                <TouchableOpacity
                  style={styles.orderPicker}
                  onPress={() => setShowOrderPicker(!showOrderPicker)}
                  disabled={loading}
                >
                  <View style={styles.orderPickerContent}>
                    <Ionicons name="receipt-outline" size={20} color={Colors.textSecondary} />
                    <Text style={[styles.orderPickerText, selectedOrder && styles.orderPickerTextSelected]}>
                      {selectedOrder ? selectedOrder.orderNumber : 'Select an order (optional)'}
                    </Text>
                  </View>
                  <Ionicons 
                    name={showOrderPicker ? "chevron-up" : "chevron-down"} 
                    size={20} 
                    color={Colors.textSecondary} 
                  />
                </TouchableOpacity>
                {showOrderPicker && (
                  <ScrollView 
                    style={styles.orderList}
                    nestedScrollEnabled={true}
                  >
                    <TouchableOpacity
                      style={styles.orderItem}
                      onPress={() => {
                        setSelectedOrder(null);
                        setShowOrderPicker(false);
                      }}
                    >
                      <Text style={styles.orderItemText}>None (no order)</Text>
                    </TouchableOpacity>
                    {orders.map((order) => (
                      <TouchableOpacity
                        key={order.id}
                        style={[
                          styles.orderItem,
                          selectedOrder?.id === order.id && styles.orderItemSelected
                        ]}
                        onPress={() => {
                          setSelectedOrder(order);
                          setShowOrderPicker(false);
                        }}
                      >
                        <View style={styles.orderItemContent}>
                          <Text style={styles.orderItemNumber}>{order.orderNumber}</Text>
                          <Text style={styles.orderItemDate}>{formatDate(order.createdAt)}</Text>
                        </View>
                        <Text style={styles.orderItemTotal}>${order.total?.toFixed(2)}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </>
            ) : (
              <View style={styles.noOrdersBox}>
                <Text style={styles.noOrdersText}>No orders found. You can still create a ticket.</Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Subject *</Text>
            <TextInput
              style={styles.input}
              placeholder="Brief description of your issue"
              placeholderTextColor={Colors.placeholder}
              value={subject}
              onChangeText={setSubject}
              maxLength={100}
              editable={!loading}
            />
            <Text style={styles.charCount}>{subject.length}/100</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Message *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Please provide details about your issue..."
              placeholderTextColor={Colors.placeholder}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
              maxLength={1000}
              editable={!loading}
            />
            <Text style={styles.charCount}>{message.length}/1000</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              💡 Our support team typically responds within 24 hours. You'll receive updates in real-time.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.submitButton, loading && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Create Ticket</Text>
          )}
        </TouchableOpacity>
      </View>

      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => {
          if (alert.onClose) {
            alert.onClose();
          } else {
            setAlert({ visible: false });
          }
        }}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  form: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
  },
  textArea: {
    minHeight: 150,
    maxHeight: 250,
  },
  charCount: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  infoBox: {
    backgroundColor: '#E7F3FF',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#1976D2',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: '#FFFFFF',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  submitButton: {
    backgroundColor: Colors.primary,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.6,
  },
  orderPickerLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  orderPickerLoadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  orderPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
  },
  orderPickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  orderPickerText: {
    fontSize: 16,
    color: Colors.placeholder,
  },
  orderPickerTextSelected: {
    color: Colors.text,
    fontWeight: '500',
  },
  orderList: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    maxHeight: 200,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  orderItemSelected: {
    backgroundColor: '#F0F9FF',
  },
  orderItemContent: {
    flex: 1,
  },
  orderItemNumber: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  orderItemDate: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  orderItemTotal: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  orderItemText: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  noOrdersBox: {
    backgroundColor: '#FFF4E6',
    borderRadius: 8,
    padding: 12,
  },
  noOrdersText: {
    fontSize: 14,
    color: '#E65100',
    textAlign: 'center',
  },
});

export default NewSupportTicketScreen;
