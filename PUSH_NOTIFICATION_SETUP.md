# 🔔 Full Push Notification Setup Guide
## For Development Build

---

## ✅ What's Already Working

Your app already has:
- ✅ Push token registration
- ✅ Notification listeners
- ✅ Firestore notification creation
- ✅ Local notifications
- ✅ Notification tap handling

---

## 🚀 Steps to Enable Full Push Notifications

### Step 1: Install the Development Build on Your Android Device

1. **Download the APK** from the build link EAS provided
2. **Transfer to your Android device** (email, cloud, USB)
3. **Install the APK** (enable "Install from Unknown Sources" if needed)
4. **Open the app** from your device

---

### Step 2: Save Push Tokens to Firestore

We need to save the user's push token so we can send notifications later.

**Update `App.js`** to save the token:

```javascript
// Around line 324, update this section:
NotificationService.registerForPushNotificationsAsync().then(async (token) => {
  if (token && user) {
    console.log('Expo Push Token:', token);
    
    // Save token to Firestore
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        expoPushToken: token,
        lastTokenUpdate: serverTimestamp()
      });
      console.log('Push token saved to Firestore');
    } catch (error) {
      console.error('Error saving push token:', error);
    }
  }
});
```

**Don't forget to import at the top:**
```javascript
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './services/firebaseConfig';
```

---

### Step 3: Create Cloud Function to Send Push Notifications

You have two options:

#### Option A: Firebase Cloud Functions (Recommended for Production)

Create a Firebase Cloud Function that sends push notifications when:
- New order is placed
- Admin sends support message
- Order status changes

#### Option B: Admin Dashboard Integration (Easiest for School Project)

Add push notification sending to your admin dashboard when:
- Updating order status
- Sending support messages

---

## 📱 Option B: Admin Dashboard Implementation (Recommended for You)

### Update your Admin Dashboard to send push notifications:

**1. Install Expo Server SDK in your dashboard:**
```bash
cd /Users/rjrenolo/fanshawe/level-3/info-3173/project/ecommerce-dashboard
npm install expo-server-sdk
```

**2. Create a notification utility file:**

`ecommerce-dashboard/src/utils/pushNotifications.js`:
```javascript
import { Expo } from 'expo-server-sdk';

const expo = new Expo();

export const sendPushNotification = async (pushToken, title, body, data = {}) => {
  if (!Expo.isExpoPushToken(pushToken)) {
    console.error(`Push token ${pushToken} is not a valid Expo push token`);
    return;
  }

  const message = {
    to: pushToken,
    sound: 'default',
    title: title,
    body: body,
    data: data,
    priority: 'high',
  };

  try {
    const ticket = await expo.sendPushNotificationsAsync([message]);
    console.log('Push notification sent:', ticket);
    return ticket;
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
};

export const sendBatchPushNotifications = async (messages) => {
  const chunks = expo.chunkPushNotifications(messages);
  const tickets = [];

  for (const chunk of chunks) {
    try {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    } catch (error) {
      console.error('Error sending batch notifications:', error);
    }
  }

  return tickets;
};
```

**3. Update Order Status Handler:**

When admin updates order status, send push notification:

```javascript
import { sendPushNotification } from '../utils/pushNotifications';
import { doc, getDoc } from 'firebase/firestore';

// In your order update function:
const updateOrderStatus = async (orderId, newStatus) => {
  // Update order status in Firestore
  await updateDoc(doc(db, 'orders', orderId), {
    status: newStatus,
    updatedAt: serverTimestamp()
  });

  // Get order details
  const orderDoc = await getDoc(doc(db, 'orders', orderId));
  const order = orderDoc.data();

  // Get user's push token
  const userDoc = await getDoc(doc(db, 'users', order.userId));
  const userData = userDoc.data();

  if (userData?.expoPushToken) {
    // Send push notification
    await sendPushNotification(
      userData.expoPushToken,
      'Order Status Updated',
      `Your order #${orderId.slice(-6)} is now ${newStatus}`,
      { orderId }
    );
  }

  // Also create Firestore notification (already working)
  await NotificationService.createNotification(
    order.userId,
    'order_update',
    'Order Status Updated',
    `Your order is now ${newStatus}`,
    orderId
  );
};
```

**4. Update Support Message Handler:**

When admin sends support message:

```javascript
// In your support message send function:
const sendSupportMessage = async (ticketId, message, senderName) => {
  // Add message to Firestore (already working)
  // ...

  // Get ticket details
  const ticketDoc = await getDoc(doc(db, 'supportMessages', ticketId));
  const ticket = ticketDoc.data();

  // Get user's push token
  const userDoc = await getDoc(doc(db, 'users', ticket.userId));
  const userData = userDoc.data();

  if (userData?.expoPushToken) {
    // Send push notification
    await sendPushNotification(
      userData.expoPushToken,
      'New Support Message',
      `${senderName}: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}`,
      { ticketId }
    );
  }
};
```

---

## 🧪 Testing Push Notifications

### Test 1: Order Status Update
1. **Login to mobile app** on your Android device
2. **Place an order**
3. **Login to admin dashboard** on your computer
4. **Update the order status**
5. **Check your phone** - you should see a push notification!

### Test 2: Support Message
1. **Create a support ticket** from mobile app
2. **Reply as admin** from dashboard
3. **Check your phone** - notification should appear!

### Test 3: Background Notifications
1. **Close the mobile app** completely (swipe away)
2. **Send a message from admin dashboard**
3. **Notification should still appear!** 🎉

---

## 🔍 Debugging Tips

### Check if push token is saved:
```javascript
// In your mobile app, check console:
console.log('Expo Push Token:', token);

// Or check Firestore:
// Go to Firebase Console → Firestore → users collection
// Check if your user document has "expoPushToken" field
```

### Test with Expo Push Notification Tool:
1. Get your push token from console logs
2. Go to: https://expo.dev/notifications
3. Paste your token
4. Send a test notification

### Common Issues:

**"Push token not saved"**
- Make sure user is logged in when registering
- Check Firestore rules allow writing to users collection

**"Notification not received"**
- Verify push token is valid (starts with `ExponentPushToken[...]`)
- Check Android notification permissions
- Ensure device has internet connection

**"Works in foreground but not background"**
- This is expected with Expo Go - development build fixes this!
- Make sure you're using the development build APK

---

## 📊 What You'll Get

With this setup, your app will have:

✅ **Remote Push Notifications** - Even when app is closed
✅ **Order Updates** - Customers notified of status changes
✅ **Support Messages** - Real-time admin message alerts
✅ **Badge Counts** - Unread notification indicators
✅ **Tap Navigation** - Go directly to order/support from notification
✅ **Sound & Vibration** - Full native notification experience

---

## 🎓 For Your School Presentation

You can demonstrate:

1. **Place an order** from mobile app
2. **Update status** from admin dashboard
3. **Show notification** appearing on phone (even when app is closed!)
4. **Tap notification** to navigate to order details

This shows a complete, production-ready notification system! 💪

---

## 📝 Quick Start Commands

```bash
# Install on your Android device
# Download APK from EAS build link → Install

# Update App.js to save push tokens
# (See Step 2 above)

# Install expo-server-sdk in dashboard
cd ../ecommerce-dashboard
npm install expo-server-sdk

# Add push notification utils
# (See Step 3 above)

# Test!
# Place order → Update status → Check phone
```

---

## 🔗 Resources

- **Expo Push Notifications Docs**: https://docs.expo.dev/push-notifications/overview/
- **Test Notifications Tool**: https://expo.dev/notifications
- **Expo Server SDK**: https://github.com/expo/expo-server-sdk-node
- **Firebase Cloud Messaging**: https://firebase.google.com/docs/cloud-messaging

---

**Ready to implement?** Let me know which option you want to go with, and I'll help you code it! 🚀
