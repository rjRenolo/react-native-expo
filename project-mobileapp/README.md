# React Native E-Commerce Mobile App

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Firebase

Open `services/firebaseConfig.js` and replace the placeholder values with your actual Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

You can get these values from your Firebase Console:
1. Go to https://console.firebase.google.com
2. Select your project
3. Go to Project Settings > General
4. Scroll down to "Your apps" section
5. Copy the config values

### 3. Run the App

```bash
# Start Expo
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run in web browser
npm run web
```

## Features Implemented (Phase 1)

✅ **Authentication System**
- Login with email/password
- Registration with user details
- Forgot/Reset password
- Form validation
- Auth state persistence with AsyncStorage
- User data stored in Firestore

✅ **Folder Structure**
- `/screens` - All screen components
- `/components` - Reusable components
- `/services` - Firebase configuration
- `/contexts` - React Context (Auth)
- `/utils` - Utility functions
- `/constants` - Theme and constants

✅ **Dependencies**
- Firebase SDK
- React Navigation (Native Stack)
- Expo Notifications
- React Hook Form
- AsyncStorage

## Project Structure

```
project-mobileapp/
├── screens/
│   ├── LoginScreen.js
│   ├── RegisterScreen.js
│   ├── ForgotPasswordScreen.js
│   └── HomeScreen.js
├── contexts/
│   └── AuthContext.js
├── services/
│   └── firebaseConfig.js
├── constants/
│   └── theme.js
├── components/
├── utils/
├── App.js
└── package.json
```

## Next Steps (Phase 2)

- Bottom tab navigation (Products, Cart, Profile, Notifications)
- Product catalog with pagination
- Product details screen
- Cart functionality
- Checkout process

## Tech Stack

- **Framework**: React Native (Expo)
- **Language**: JavaScript
- **Navigation**: React Navigation
- **Backend**: Firebase (Auth, Firestore, Storage)
- **State Management**: React Context API
- **Form Validation**: react-hook-form
