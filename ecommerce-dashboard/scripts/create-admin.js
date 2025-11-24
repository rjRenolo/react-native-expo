/**
 * Script to create a default admin user in Firebase
 * Run with: node scripts/create-admin.js
 */

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const firebaseConfig = {
  apiKey: process.env['API_KEY'],
  authDomain: process.env['AUTH_DOMAIN'],
  projectId: process.env['PROJECT_ID'],
  storageBucket: process.env['STORAGE_BUCKET'],
  messagingSenderId: process.env['MESSAGING_SENDER_ID'],
  appId: process.env['APP_ID']
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Default admin credentials
const ADMIN_EMAIL = 'admin@ecommerce.com';
const ADMIN_PASSWORD = 'Admin123!@#'; // Change this after first login!

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    
    // Create authentication user
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      ADMIN_EMAIL,
      ADMIN_PASSWORD
    );
    
    const userId = userCredential.user.uid;
    console.log('✅ Auth user created with UID:', userId);
    
    // Create user document in Firestore
    await setDoc(doc(db, 'users', userId), {
      email: ADMIN_EMAIL,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      phoneNumber: '',
      photoURL: '',
      isActive: true,
      emailVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: null,
      preferences: {
        notifications: {
          email: true,
          push: true,
          sms: false
        },
        theme: 'light',
        language: 'en'
      }
    });
    
    console.log('✅ User document created in Firestore');
    console.log('\n🎉 Admin user created successfully!');
    console.log('\nLogin credentials:');
    console.log('Email:', ADMIN_EMAIL);
    console.log('Password:', ADMIN_PASSWORD);
    console.log('\n⚠️  IMPORTANT: Change this password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    
    if (error.code === 'auth/email-already-in-use') {
      console.log('\nℹ️  Admin user already exists. Use password reset if needed.');
    }
    
    process.exit(1);
  }
}

createAdminUser();
