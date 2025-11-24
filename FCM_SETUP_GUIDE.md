# 🔥 Firebase Cloud Messaging Setup for Push Notifications

## Why You Need This

Expo needs your Firebase credentials to send push notifications to Android devices. Without this, notifications won't be delivered.

---

## ✅ Quick Solution: Use FCM V1 (Recommended)

### Step 1: Get Service Account JSON from Firebase

1. Go to **Firebase Console**: https://console.firebase.google.com
2. Select your project: **info3173-project-44130**
3. Click **gear icon** ⚙️ → **Project settings**
4. Go to **Service accounts** tab
5. Click **"Generate new private key"**
6. Download the JSON file (keep it safe!)

### Step 2: Upload to Expo

```bash
cd /Users/rjrenolo/fanshawe/level-3/info-3173/project/project-mobileapp
eas credentials
```

When prompted:
1. Select **Android**
2. Select **development** profile
3. Choose **"Push Notifications (FCM V1)"**
4. Choose **"Upload a Google Service Account JSON Key"**
5. Provide the path to the JSON file you downloaded

### Step 3: Rebuild (Required!)

```bash
eas build --profile development --platform android
```

FCM credentials are baked into the build, so you need to rebuild after configuring them.

---

## 🔍 Check Current Status

Your current status shows:
```
Push Notifications (FCM Legacy): None assigned yet
Push Notifications (FCM V1): None assigned yet
```

This means **no FCM credentials are configured** - that's why notifications aren't being delivered!

---

## 📱 Test Notification Permission Manually

While FCM is being set up, test if permissions work at all:

### Add to ProfileScreen (for testing):

```javascript
import NotificationService from '../../services/NotificationService';
import { Alert } from 'react-native';

// Add a button in your profile screen
<Button
  title="Test Notification Permission"
  onPress={async () => {
    const token = await NotificationService.registerForPushNotificationsAsync();
    if (token) {
      Alert.alert('Success!', `Token: ${token.substring(0, 50)}...`);
    } else {
      Alert.alert('Failed', 'Could not get notification permission');
    }
  }}
/>
```

This will manually trigger the permission request.

---

## 🎯 Complete Checklist

- [ ] Download Service Account JSON from Firebase
- [ ] Run `eas credentials` and upload the JSON
- [ ] Rebuild with `eas build --profile development --platform android`
- [ ] Install new APK on device
- [ ] Logout and login to trigger permission request
- [ ] Check console for: `✅ Push token saved to Firestore`
- [ ] Update order status from admin dashboard
- [ ] Receive notification! 🎉

---

## 🆘 Alternative: Test with Expo's Push Tool First

Before rebuilding, test if your current token even works:

1. Get your push token from mobile app console
2. Go to: https://expo.dev/notifications
3. Paste the token
4. Send a test notification

If this **doesn't work**, the issue is:
- ❌ FCM not configured (most likely)
- ❌ Token is invalid

If this **works**, the issue is:
- ❌ Your API integration
- ❌ Network connectivity

---

## 📝 Why This Happens

Development builds need FCM credentials because:
1. Expo Go has FCM pre-configured (that's why it works there)
2. Your custom development build needs its own FCM setup
3. The credentials tell Firebase "this app can receive notifications"

**Without FCM credentials = No notifications delivered!**

---

## ⚡ Quick Test Without Rebuild

If you want to test **immediately** without rebuilding:

Use **Expo Go** temporarily:
```bash
cd project-mobileapp
npx expo start
```

Scan QR code with Expo Go. Notifications will work (limited), but at least you can test the flow!

---

**Next step:** Get that Service Account JSON and configure FCM! 🔥
