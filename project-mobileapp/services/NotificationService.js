import { collection, addDoc, query, where, onSnapshot, orderBy, updateDoc, doc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from './firebaseConfig';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  notificationListener = null;
  responseListener = null;

  // Register for push notifications and get Expo Push Token
  async registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF6B6B',
      });
    }

    // Request notification permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('❌ Failed to get push notification permission!');
      return null;
    }
    
    // Get Expo push token
    try {
      const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
      
      if (!projectId) {
        console.warn('⚠️ Project ID not found in config');
      }
      
      token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      console.log('✅ Push token obtained successfully');
    } catch (error) {
      console.error('❌ Error getting push token:', error);
      token = null;
    }

    return token;
  }

  // Set up notification listeners
  setupNotificationListeners(onNotificationReceived, onNotificationTapped) {
    // This listener is fired whenever a notification is received while the app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(notification => {
      if (onNotificationReceived) {
        onNotificationReceived(notification);
      }
    });

    // This listener is fired whenever a user taps on or interacts with a notification
    this.responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      if (onNotificationTapped) {
        onNotificationTapped(response);
      }
    });
  }

  // Remove notification listeners
  removeNotificationListeners() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }

  // Create a notification in Firestore
  async createNotification(userId, type, title, message, orderId = null, ticketId = null) {
    try {
      // Check for recent duplicate notifications (within last 5 seconds)
      const fiveSecondsAgo = new Date(Date.now() - 5000);
      const recentNotificationsQuery = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('type', '==', type),
        where('title', '==', title)
      );
      
      const recentNotifications = await getDocs(recentNotificationsQuery);
      
      // Check if we have a very recent duplicate
      for (const doc of recentNotifications.docs) {
        const notifData = doc.data();
        const createdAt = notifData.createdAt?.toDate();
        
        if (createdAt && createdAt > fiveSecondsAgo) {
          // Check if message content is similar
          if (notifData.message === message) {
            console.log('⚠️ Duplicate notification detected, skipping creation');
            return doc.id;
          }
        }
      }

      const notificationData = {
        userId,
        type,
        title,
        message,
        isRead: false,
        createdAt: serverTimestamp(),
      };

      if (orderId) {
        notificationData.orderId = orderId;
      }

      if (ticketId) {
        notificationData.ticketId = ticketId;
      }

      const docRef = await addDoc(collection(db, 'notifications'), notificationData);
      console.log('✅ Notification created:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Listen to user's notifications in real-time
  listenToUserNotifications(userId, callback) {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const notifications = [];
      querySnapshot.forEach((doc) => {
        notifications.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      callback(notifications);
    });
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        isRead: true,
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read for a user
  async markAllAsRead(userId) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('isRead', '==', false)
      );

      const querySnapshot = await getDocs(q);
      const updates = [];

      querySnapshot.forEach((document) => {
        const notificationRef = doc(db, 'notifications', document.id);
        updates.push(updateDoc(notificationRef, { isRead: true }));
      });

      await Promise.all(updates);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Get unread notification count
  async getUnreadCount(userId) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('isRead', '==', false)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  // Schedule a local notification (for testing)
  async scheduleLocalNotification(title, body, data = {}, seconds = 1) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: { seconds },
    });
  }

  // Send immediate local notification
  async sendLocalNotification(title, body, data = {}) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: null, // null means immediate
    });
  }

  // Get notification badge count
  async getBadgeCount() {
    return await Notifications.getBadgeCountAsync();
  }

  // Set notification badge count
  async setBadgeCount(count) {
    await Notifications.setBadgeCountAsync(count);
  }

  // Clear all notifications
  async clearAllNotifications() {
    await Notifications.dismissAllNotificationsAsync();
  }

  // Monitor support tickets for new admin messages
  monitorSupportMessages(userId) {
    const q = query(
      collection(db, 'supportMessages'),
      where('userId', '==', userId),
      orderBy('lastMessageAt', 'desc')
    );

    // Store message counts per ticket
    const messageCounts = new Map();
    let isInitialLoad = true;

    return onSnapshot(q, (snapshot) => {
      // Skip creating notifications on initial load
      if (isInitialLoad) {
        snapshot.forEach((docSnapshot) => {
          const ticketData = docSnapshot.data();
          const ticketId = docSnapshot.id;
          const messages = ticketData.messages || [];
          messageCounts.set(ticketId, messages.length);
        });
        isInitialLoad = false;
        return;
      }

      snapshot.forEach(async (docSnapshot) => {
        const ticketData = docSnapshot.data();
        const ticketId = docSnapshot.id;
        const messages = ticketData.messages || [];
        const currentCount = messages.length;
        const previousCount = messageCounts.get(ticketId) || 0;

        // Check if there are new messages
        if (currentCount > previousCount) {
          const lastMessage = messages[currentCount - 1];
          
          // Only create notification if last message is from admin
          if (lastMessage.senderType === 'admin') {
            // Check if notification already exists for this message
            const existingNotificationsQuery = query(
              collection(db, 'notifications'),
              where('userId', '==', userId),
              where('ticketId', '==', ticketId),
              where('type', '==', 'support_message')
            );
            
            const existingNotifications = await getDocs(existingNotificationsQuery);
            
            // Check if we already have a notification with this exact message
            let notificationExists = false;
            existingNotifications.forEach((doc) => {
              const notifData = doc.data();
              if (notifData.message && notifData.message.includes(lastMessage.message.substring(0, 20))) {
                notificationExists = true;
              }
            });

            if (!notificationExists) {
              await this.createNotification(
                userId,
                'support_message',
                'New Support Message',
                `${lastMessage.senderName}: ${lastMessage.message.substring(0, 50)}${lastMessage.message.length > 50 ? '...' : ''}`,
                null,
                ticketId
              );
            }
          }
          
          messageCounts.set(ticketId, currentCount);
        }
      });
    }, (error) => {
      console.error('Error monitoring support messages:', error);
    });
  }
}

export default new NotificationService();
