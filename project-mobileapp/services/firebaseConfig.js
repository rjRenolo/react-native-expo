import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
// Replace with your actual Firebase config
// API_KEY="AIzaSyDD64Iz-5fvVl69MJnAwtFfhG7g3eqIpUY"
// AUTH_DOMAIN="info3173-project-44130.firebaseapp.com"
// PROJECT_ID="info3173-project-44130"
// STORAGE_BUCKET="info3173-project-44130.firebasestorage.app"
// MESSAGING_SENDER_ID="696447768122"
// APP_ID="1:696447768122:web:d6015f67e0d5cbe3120703"
// MEASUREMENT_ID="G-MC4NCZN7W2"
const firebaseConfig = {
  apiKey: "AIzaSyDD64Iz-5fvVl69MJnAwtFfhG7g3eqIpUY",
  authDomain: "info3173-project-44130.firebaseapp.com",
  projectId: "info3173-project-44130",
  storageBucket: "info3173-project-44130.firebasestorage.app",
  messagingSenderId: "696447768122",
  appId: "1:696447768122:web:d6015f67e0d5cbe3120703"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

// Initialize Storage
const storage = getStorage(app);

export { app, auth, db, storage };
