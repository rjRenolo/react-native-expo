import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import SupportService from '../../services/SupportService';
import CustomAlert from '../../components/CustomAlert';
import { Colors } from '../../constants/theme';

const SupportChatScreen = ({ route, navigation }) => {
  const { ticketId } = route.params;
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [alert, setAlert] = useState({ visible: false });
  const flatListRef = useRef(null);

  useEffect(() => {
    // Listen to ticket updates in real-time
    const unsubscribe = SupportService.listenToTicket(ticketId, (updatedTicket) => {
      if (updatedTicket) {
        setTicket(updatedTicket);
        setMessages(updatedTicket.messages || []);
        setLoading(false);
        
        // Mark as read by user
        if (updatedTicket.unreadByUser) {
          SupportService.markAsReadByUser(ticketId);
        }
      } else {
        setAlert({
          visible: true,
          type: 'error',
          title: 'Ticket Not Found',
          message: 'This support ticket could not be found.',
          onClose: () => navigation.goBack()
        });
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [ticketId]);

  useEffect(() => {
    // Auto-scroll to bottom when messages change
    if (messages.length > 0 && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  useEffect(() => {
    // Set navigation title with status
    if (ticket) {
      navigation.setOptions({
        title: ticket.subject,
        headerRight: () => (
          <View style={styles.headerRight}>
            <View style={[styles.liveBadge, { backgroundColor: getStatusColor(ticket.status) }]}>
              <Text style={styles.liveBadgeText}>{getStatusText(ticket.status)}</Text>
            </View>
          </View>
        ),
      });
    }
  }, [ticket, navigation]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      await SupportService.sendMessage(
        ticketId,
        user.uid,
        user.displayName || 'Anonymous',
        messageText
      );
    } catch (error) {
      console.error('Error sending message:', error);
      setAlert({
        visible: true,
        type: 'error',
        title: 'Send Failed',
        message: 'Failed to send message. Please try again.'
      });
      setNewMessage(messageText); // Restore message
    } finally {
      setSending(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return Colors.warning;
      case 'in_progress':
        return Colors.primary;
      case 'resolved':
        return Colors.success;
      default:
        return Colors.textSecondary;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'open':
        return 'Open';
      case 'in_progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      default:
        return status;
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const renderMessage = ({ item, index }) => {
    const isCustomer = item.senderType === 'customer';
    const isCurrentUser = item.senderId === user.uid;
    
    return (
      <View style={[styles.messageContainer, isCustomer ? styles.messageRight : styles.messageLeft]}>
        <View style={[styles.messageBubble, isCustomer ? styles.customerBubble : styles.adminBubble]}>
          {!isCustomer && (
            <Text style={styles.senderName}>{item.senderName}</Text>
          )}
          <Text style={[styles.messageText, isCustomer ? styles.customerText : styles.adminText]}>
            {item.message}
          </Text>
          <Text style={[styles.timestamp, isCustomer ? styles.customerTimestamp : styles.adminTimestamp]}>
            {formatTimestamp(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading chat...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item, index) => `${item.senderId}-${index}`}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {ticket?.orderNumber && (
        <TouchableOpacity 
          style={styles.orderInfoBanner}
          onPress={() => {
            if (ticket.orderId) {
              navigation.navigate('OrderDetails', { 
                orderId: ticket.orderId,
                orderNumber: ticket.orderNumber 
              });
            }
          }}
          activeOpacity={0.7}
        >
          <View style={styles.orderInfoContent}>
            <Ionicons name="receipt-outline" size={20} color={Colors.primary} />
            <Text style={styles.orderInfoText}>
              Related to Order: <Text style={styles.orderNumberText}>{ticket.orderNumber}</Text>
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      )}

      {ticket?.status === 'resolved' && (
        <View style={styles.resolvedBanner}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
          <Text style={styles.resolvedText}>This ticket has been resolved</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor={Colors.placeholder}
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
          maxLength={1000}
          editable={!sending && ticket?.status !== 'resolved'}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!newMessage.trim() || sending) && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={!newMessage.trim() || sending || ticket?.status === 'resolved'}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="send" size={20} color="#FFFFFF" />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  headerRight: {
    marginRight: 16,
  },
  liveBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  messageList: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  messageLeft: {
    alignSelf: 'flex-start',
  },
  messageRight: {
    alignSelf: 'flex-end',
  },
  messageBubble: {
    borderRadius: 16,
    padding: 12,
  },
  customerBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  adminBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  customerText: {
    color: '#FFFFFF',
  },
  adminText: {
    color: Colors.text,
  },
  timestamp: {
    fontSize: 11,
  },
  customerTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  adminTimestamp: {
    color: Colors.textSecondary,
  },
  orderInfoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#BFDBFE',
  },
  orderInfoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  orderInfoText: {
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  orderNumberText: {
    fontWeight: '600',
    color: Colors.primary,
  },
  resolvedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    gap: 8,
  },
  resolvedText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.success,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.text,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default SupportChatScreen;
