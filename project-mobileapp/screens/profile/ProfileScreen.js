import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../services/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  // Reload profile when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserProfile();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserProfile = async () => {
    try {
      // Get fresh data from Firebase Auth
      const currentUser = auth.currentUser;
      
      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const firestoreData = userDoc.exists() ? userDoc.data() : {};
      
      setUserProfile({
        name: currentUser?.displayName || firestoreData.fullName || user?.displayName || 'User',
        email: user?.email || '',
        phone: firestoreData.phone || '',
        photoURL: currentUser?.photoURL || user?.photoURL || null,
      });
    } catch (error) {
      console.error('Error loading user profile:', error);
      // Fallback to user from context
      setUserProfile({
        name: user?.displayName || 'User',
        email: user?.email || '',
        phone: '',
        photoURL: user?.photoURL || null,
      });
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          }
        },
      ]
    );
  };

  const menuItems = [
    {
      id: 'edit',
      icon: 'person-outline',
      title: 'Edit Profile',
      subtitle: 'Update your information',
      onPress: () => navigation.navigate('EditProfile'),
    },
    {
      id: 'password',
      icon: 'lock-closed-outline',
      title: 'Change Password',
      subtitle: 'Update your password',
      onPress: () => navigation.navigate('ChangePassword'),
    },
    {
      id: 'orders',
      icon: 'receipt-outline',
      title: 'Order History',
      subtitle: 'View your past orders',
      onPress: () => navigation.navigate('OrderHistory'),
    },
    {
      id: 'addresses',
      icon: 'location-outline',
      title: 'My Addresses',
      subtitle: 'Manage shipping addresses',
      onPress: () => navigation.navigate('Addresses'),
    },
    {
      id: 'payment',
      icon: 'card-outline',
      title: 'Payment Methods',
      subtitle: 'Manage payment cards',
      onPress: () => navigation.navigate('PaymentMethods'),
    },
    {
      id: 'support',
      icon: 'help-circle-outline',
      title: 'Help & Support',
      subtitle: 'Get help or contact us',
      onPress: () => navigation.navigate('Support'),
    },
    {
      id: 'faq',
      icon: 'chatbox-ellipses-outline',
      title: 'FAQ',
      subtitle: 'Frequently asked questions',
      onPress: () => navigation.navigate('FAQ'),
    },
    {
      id: 'about',
      icon: 'information-circle-outline',
      title: 'About',
      subtitle: 'App info & developer',
      onPress: () => navigation.navigate('About'),
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          {userProfile?.photoURL ? (
            <Image
              source={{ uri: userProfile.photoURL }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.profileImage, styles.profileImagePlaceholder]}>
              <Ionicons name="person" size={48} color={Colors.white} />
            </View>
          )}
        </View>
        <Text style={styles.userName}>{userProfile?.name}</Text>
        <Text style={styles.userEmail}>{userProfile?.email}</Text>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              index === menuItems.length - 1 && styles.menuItemLast,
            ]}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconContainer}>
              <Ionicons name={item.icon} size={24} color={Colors.primary} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.mediumGray} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.7}
      >
        <Ionicons name="log-out-outline" size={24} color={Colors.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* App Version */}
      <Text style={styles.versionText}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
  },
  profileImageContainer: {
    marginBottom: Spacing.lg,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileImagePlaceholder: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: Fonts.xl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  userEmail: {
    fontSize: Fonts.md,
    color: Colors.textSecondary,
  },
  menuContainer: {
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  menuSubtitle: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  logoutText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.danger,
  },
  versionText: {
    textAlign: 'center',
    fontSize: Fonts.sm,
    color: Colors.mediumGray,
    paddingVertical: Spacing.xl,
  },
});
