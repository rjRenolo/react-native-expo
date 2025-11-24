# Development Build Setup Guide
## Full Push Notification Support for Expo App

---

## 📋 Prerequisites

1. **Expo Account** - Create one at https://expo.dev/signup if you don't have one
2. **EAS CLI Installed** - Already installed ✅
3. **Physical iOS/Android Device** - Push notifications don't work in simulators
4. **Firebase Project** - Already set up ✅

---

## 🚀 Step-by-Step Setup

### Step 1: Login to Expo Account

```bash
cd /Users/rjrenolo/fanshawe/level-3/info-3173/project/project-mobileapp
eas login
```

**Enter your Expo credentials:**
- Email or username
- Password

If you don't have an account, create one at: https://expo.dev/signup

---

### Step 2: Configure EAS Project

```bash
eas build:configure
```

This will create an `eas.json` file with build configurations.

**What it does:**
- Sets up your project for EAS builds
- Creates build profiles (development, preview, production)
- Links your project to Expo servers

---

### Step 3: Update app.json

Make sure your `app.json` has the correct configuration:

```json
{
  "expo": {
    "name": "E-Commerce App",
    "slug": "ecommerce-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "updates": {
      "fallbackToCacheTimeout": 0
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.ecommerceapp"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      },
      "package": "com.yourcompany.ecommerceapp",
      "permissions": [
        "android.permission.RECEIVE_BOOT_COMPLETED",
        "android.permission.VIBRATE"
      ]
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#FF6B6B"
        }
      ]
    ],
    "extra": {
      "eas": {
        "projectId": "YOUR_PROJECT_ID_HERE"
      }
    }
  }
}
```

---

### Step 4: Build Development Client

**For iOS (requires Mac):**
```bash
eas build --profile development --platform ios
```

**For Android:**
```bash
eas build --profile development --platform android
```

**For Both:**
```bash
eas build --profile development --platform all
```

**Note:** First build takes 10-20 minutes. Subsequent builds are faster.

---

### Step 5: Install Development Build on Device

#### iOS:
1. After build completes, you'll get a download link
2. Open the link on your iPhone
3. Install the app (you may need to trust the developer certificate)

#### Android:
1. After build completes, download the `.apk` file
2. Transfer to your Android device
3. Install the APK (enable "Install from Unknown Sources" if needed)

---

### Step 6: Start Development Server

```bash
npx expo start --dev-client
```

**What this does:**
- Starts Metro bundler
- Shows QR code
- Use the development build app to scan the QR code

---

### Step 7: Test Push Notifications

Once your development build is running:

1. **Register for notifications** - The app will request permission
2. **Get Expo Push Token** - Check console logs for the token
3. **Test notification** - Place an order or have admin send a support message
4. **Verify notification appears** - Should show even when app is closed/backgrounded

---

## 🔧 Alternative: Quick Test Without Full Build

If you just want to test the notification UI without actual push:

### Option A: Use Expo Go (Limited)
- ✅ UI testing works
- ✅ Local notifications work
- ❌ Remote push notifications don't work
- ❌ Background notifications don't work

### Option B: Test with Local Notifications
Already implemented in `NotificationService.js`:

```javascript
// Test local notification
await NotificationService.sendLocalNotification(
  'Test Notification',
  'This is a test message',
  { orderId: '123' }
);
```

---

## 📱 Firebase Cloud Messaging Setup

Your app is already configured for FCM API v1. When running on development build:

### iOS Additional Setup:
1. **Apple Developer Account** required
2. **APNs Authentication Key** needed
3. Upload to Firebase Console → Project Settings → Cloud Messaging → iOS APNs

### Android Setup:
Already configured! Just build and run. ✅

---

## 🐛 Troubleshooting

### Build Fails:
- Check your Expo account has available builds
- Verify `app.json` is valid JSON
- Ensure bundle identifiers are unique

### Notifications Not Working:
- Verify you're on a physical device (not simulator)
- Check notification permissions are granted
- Verify Firebase Cloud Messaging is enabled
- Check console for Expo Push Token

### "Expo Go" Warning:
- This is expected - you're building a custom dev client
- The warning goes away once you use the dev build

---

## 💡 Quick Command Reference

```bash
# Login to Expo
eas login

# Configure project
eas build:configure

# Build for development
eas build --profile development --platform android
eas build --profile development --platform ios

# Start dev server
npx expo start --dev-client

# Check build status
eas build:list

# View build logs
eas build:view [BUILD_ID]
```

---

## 📊 Build Profiles in eas.json

After running `eas build:configure`, you'll have:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "distribution": "store"
    }
  }
}
```

- **development** - For testing with hot reload
- **preview** - For internal testing without dev server
- **production** - For app store submission

---

## 🎯 What You Get With Development Build

✅ **Full Push Notifications** - Remote notifications work
✅ **Background Notifications** - Receive when app is closed
✅ **Notification Tap Handling** - Navigate to correct screen
✅ **Badge Counts** - Update app icon badge
✅ **Sound & Vibration** - Full notification experience
✅ **Hot Reload** - Still have fast development workflow
✅ **Native Modules** - All Expo modules work fully

---

## 🚀 For Your School Project

### Recommended Approach:
1. **Demo in Expo Go** - Show UI and functionality
2. **Mention Dev Build** - Explain it's needed for full push notifications
3. **Show Setup Process** - Walk through this guide
4. **Live Demo Alternative** - Use local notifications to demonstrate

### Time Estimate:
- **First time setup**: ~30 minutes
- **Build time**: ~15 minutes
- **Total**: ~45 minutes for full setup

---

## 📝 Notes

- Development builds are **free** on Expo (up to certain limits)
- You can build **locally** with `--local` flag if you have Xcode/Android Studio
- Development builds can be **shared** with testers via QR code
- Firebase integration works **out of the box** with dev builds

---

## 🎓 For School Presentation

You can say:

> "Our app is built with Expo and supports full push notifications. While we're demonstrating in Expo Go for convenience, the app can be built as a development client using EAS Build for complete push notification functionality including background notifications, badge counts, and notification tap handling. The notification system is fully implemented and tested with local notifications."

This shows you understand the limitation and know how to solve it! 💪

---

## 🔗 Useful Links

- **EAS Build Docs**: https://docs.expo.dev/build/introduction/
- **Push Notifications Guide**: https://docs.expo.dev/push-notifications/overview/
- **Expo Dev Client**: https://docs.expo.dev/develop/development-builds/introduction/
- **Firebase Cloud Messaging**: https://firebase.google.com/docs/cloud-messaging

---

**Need Help?** Check the Expo Discord or their documentation!
