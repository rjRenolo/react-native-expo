import React, { useState, useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommonActions } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider, useCart } from './contexts/CartContext';
import NotificationService from './services/NotificationService';
import { db } from './services/firebaseConfig';

// Auth Screens
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';
import ForgotPasswordScreen from './screens/auth/ForgotPasswordScreen';

// Product Screens
import ProductsScreen from './screens/products/ProductsScreen';
import ProductDetailsScreen from './screens/products/ProductDetailsScreen';
import WishlistScreen from './screens/products/WishlistScreen';

// Cart Screens
import CartScreen from './screens/cart/CartScreen';
import CheckoutScreen from './screens/cart/CheckoutScreen';
import OrderConfirmationScreen from './screens/cart/OrderConfirmationScreen';

// Profile Screens
import ProfileScreen from './screens/profile/ProfileScreen';
import EditProfileScreen from './screens/profile/EditProfileScreen';
import ChangePasswordScreen from './screens/profile/ChangePasswordScreen';
import OrderHistoryScreen from './screens/profile/OrderHistoryScreen';
import OrderDetailsScreen from './screens/profile/OrderDetailsScreen';
import AddressesScreen from './screens/profile/AddressesScreen';
import AddEditAddressScreen from './screens/profile/AddEditAddressScreen';
import PaymentMethodsScreen from './screens/profile/PaymentMethodsScreen';
import AddEditPaymentScreen from './screens/profile/AddEditPaymentScreen';
import SupportScreen from './screens/profile/SupportScreen';
import NewSupportTicketScreen from './screens/profile/NewSupportTicketScreen';
import SupportChatScreen from './screens/profile/SupportChatScreen';
import HelpScreen from './screens/profile/HelpScreen';
import FAQScreen from './screens/profile/FAQScreen';
import AboutScreen from './screens/profile/AboutScreen';

// Notification Screens
import NotificationsScreen from './screens/notifications/NotificationsScreen';

import { Colors } from './constants/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

function ProductsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ProductsList" 
        component={ProductsScreen} 
        options={{ title: 'Products' }} 
      />
      <Stack.Screen 
        name="ProductDetails" 
        component={ProductDetailsScreen} 
        options={{ title: 'Product Details' }} 
      />
      <Stack.Screen 
        name="Wishlist" 
        component={WishlistScreen} 
        options={{ title: 'My Wishlist' }} 
      />
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CartList" 
        component={CartScreen} 
        options={{ title: 'Shopping Cart' }} 
      />
      <Stack.Screen 
        name="Checkout" 
        component={CheckoutScreen} 
        options={{ title: 'Checkout' }} 
      />
      <Stack.Screen 
        name="OrderConfirmation" 
        component={OrderConfirmationScreen} 
        options={{ 
          title: 'Order Confirmed',
          headerLeft: () => null, // Prevent back navigation
          gestureEnabled: false,
        }} 
      />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator initialRouteName="ProfileMain">
      <Stack.Screen 
        name="ProfileMain" 
        component={ProfileScreen} 
        options={{ title: 'Profile' }} 
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen} 
        options={{ title: 'Edit Profile' }} 
      />
      <Stack.Screen 
        name="ChangePassword" 
        component={ChangePasswordScreen} 
        options={{ title: 'Change Password' }} 
      />
      <Stack.Screen 
        name="OrderHistory" 
        component={OrderHistoryScreen} 
        options={{ title: 'Order History' }} 
      />
      <Stack.Screen 
        name="OrderDetails" 
        component={OrderDetailsScreen} 
        options={{ title: 'Order Details' }} 
      />
      <Stack.Screen 
        name="Addresses" 
        component={AddressesScreen} 
        options={{ title: 'My Addresses' }} 
      />
      <Stack.Screen 
        name="AddEditAddress" 
        component={AddEditAddressScreen} 
        options={({ route }) => ({ 
          title: route.params?.addressId ? 'Edit Address' : 'Add Address' 
        })} 
      />
      <Stack.Screen 
        name="PaymentMethods" 
        component={PaymentMethodsScreen} 
        options={{ title: 'Payment Methods' }} 
      />
      <Stack.Screen 
        name="AddEditPayment" 
        component={AddEditPaymentScreen} 
        options={({ route }) => ({ 
          title: route.params?.paymentId ? 'Edit Payment' : 'Add Payment Method' 
        })} 
      />
      <Stack.Screen 
        name="Support" 
        component={SupportScreen} 
        options={{ title: 'Help & Support' }} 
      />
      <Stack.Screen 
        name="NewSupportTicket" 
        component={NewSupportTicketScreen} 
        options={{ title: 'New Ticket' }} 
      />
      <Stack.Screen 
        name="SupportChat" 
        component={SupportChatScreen} 
        options={{ title: 'Support Chat' }} 
      />
      <Stack.Screen 
        name="Help" 
        component={HelpScreen} 
        options={{ title: 'Help & Support' }} 
      />
      <Stack.Screen 
        name="FAQ" 
        component={FAQScreen} 
        options={{ title: 'FAQ' }} 
      />
      <Stack.Screen 
        name="About" 
        component={AboutScreen} 
        options={{ title: 'About' }} 
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { getItemCount } = useCart();
  const { user } = useAuth();
  const cartCount = getItemCount();
  const [notificationCount, setNotificationCount] = useState(0);
  const insets = useSafeAreaInsets();

  // Set up notification listeners for badge count
  useEffect(() => {
    if (!user) return;

    const unsubscribe = NotificationService.listenToUserNotifications(
      user.uid,
      (notifications) => {
        const unreadCount = notifications.filter(n => !n.isRead).length;
        setNotificationCount(unreadCount);
        NotificationService.setBadgeCount(unreadCount);
      }
    );

    return () => unsubscribe();
  }, [user]);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray500,
        tabBarStyle: {
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 85 : 60 + Math.max(insets.bottom, 8),
          backgroundColor: Colors.white,
          borderTopWidth: 1,
          borderTopColor: Colors.gray200,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
      screenListeners={({ navigation, route }) => ({
        tabPress: (e) => {
          // Reset Cart stack to initial screen when Cart tab is pressed
          if (route.name === 'Cart') {
            const state = navigation.getState();
            const cartRoute = state.routes.find(r => r.name === 'Cart');
            if (cartRoute?.state?.index > 0) {
              // Cart stack has navigated away from initial screen
              e.preventDefault();
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'Cart', state: { routes: [{ name: 'CartList' }] } }],
                })
              );
            }
          }
          // Reset Profile stack to initial screen when Profile tab is pressed
          if (route.name === 'Profile') {
            const state = navigation.getState();
            const profileRoute = state.routes.find(r => r.name === 'Profile');
            if (profileRoute?.state?.index > 0) {
              // Profile stack has navigated away from initial screen
              e.preventDefault();
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'Profile', state: { routes: [{ name: 'ProfileMain' }] } }],
                })
              );
            }
          }
        },
      })}
    >
      <Tab.Screen 
        name="Products" 
        component={ProductsStack} 
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="storefront-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Cart" 
        component={CartStack} 
        options={{
          headerShown: false,
          tabBarBadge: cartCount > 0 ? cartCount : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStack} 
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Notifications" 
        component={NotificationsScreen} 
        options={{
          tabBarBadge: notificationCount > 0 ? notificationCount : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { user, loading } = useAuth();
  const navigationRef = useRef();
  const notificationListener = useRef();
  const responseListener = useRef();
  const supportMessageMonitor = useRef();

  useEffect(() => {
    if (!user) return;

    // Register for push notifications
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
          console.log('✅ Push token saved to Firestore');
        } catch (error) {
          console.error('❌ Error saving push token:', error);
        }
      }
    });

    // Set up notification listeners
    notificationListener.current = NotificationService.setupNotificationListeners(
      (notification) => {
        // Handle notification received while app is in foreground
        console.log('Notification received:', notification);
      },
      (response) => {
        // Handle notification tap/interaction
        const { orderId, ticketId } = response.notification.request.content.data;
        
        if (orderId) {
          navigationRef.current?.navigate('Profile', {
            screen: 'OrderDetails',
            params: { orderId },
          });
        } else if (ticketId) {
          navigationRef.current?.navigate('Profile', {
            screen: 'SupportChat',
            params: { ticketId },
          });
        }
      }
    );

    // Monitor support tickets for new admin messages
    supportMessageMonitor.current = NotificationService.monitorSupportMessages(user.uid);

    return () => {
      // Clean up listeners
      if (notificationListener.current) {
        NotificationService.removeNotificationListeners(notificationListener.current);
      }
      if (supportMessageMonitor.current) {
        supportMessageMonitor.current(); // Unsubscribe from support message monitor
      }
    };
  }, [user]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return user ? <MainTabs /> : <AuthStack />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <NavigationContainer ref={(ref) => {
            // Make navigation ref available to AppNavigator
            if (ref) {
              const appNavigator = ref.getCurrentRoute();
            }
          }}>
            <AppNavigator />
          </NavigationContainer>
          <StatusBar style="auto" />
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}