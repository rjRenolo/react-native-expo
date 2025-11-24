import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { Colors, Fonts, Spacing } from '../constants/theme';

export default function HomeScreen() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome!</Text>
      <Text style={styles.text}>Email: {user?.email}</Text>
      <Text style={styles.text}>Name: {user?.displayName || 'Not set'}</Text>
      
      <TouchableOpacity style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.xl,
  },
  title: {
    fontSize: Fonts.sizes.xxxl,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: Spacing.lg,
  },
  text: {
    fontSize: Fonts.sizes.md,
    color: Colors.gray[600],
    marginBottom: Spacing.sm,
  },
  button: {
    backgroundColor: Colors.danger,
    padding: Spacing.md,
    borderRadius: 8,
    marginTop: Spacing.xl,
    minWidth: 120,
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
  },
});
