import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function AboutScreen() {
  const handleOpenLink = (url) => {
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.iconContainer}>
          <Ionicons name="phone-portrait-outline" size={60} color={Colors.primary} />
        </View>
        <Text style={styles.appTitle}>E-Commerce Mobile App</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>

      {/* Project Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About This Project</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Ionicons name="school-outline" size={20} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Course</Text>
              <Text style={styles.infoValue}>INFO-3173</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="code-slash-outline" size={20} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Technologies</Text>
              <Text style={styles.infoValue}>React Native, Expo SDK 54, Firebase</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Year</Text>
              <Text style={styles.infoValue}>2025</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Developer Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Developer</Text>
        <View style={styles.card}>
          <View style={styles.developerHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>JR</Text>
            </View>
            <View style={styles.developerInfo}>
              <Text style={styles.developerName}>Jhon Roland Renolo</Text>
              <Text style={styles.developerTitle}>Full Stack Developer</Text>
            </View>
          </View>

          <Text style={styles.bio}>
            I am a full stack developer with a passion for creating beautiful and functional applications. 
            I have a strong background in web development, especially in backend development that can 
            provide great value to your organization.
          </Text>

          {/* Portfolio Button */}
          <TouchableOpacity
            style={styles.portfolioButton}
            onPress={() => handleOpenLink('https://www.rjrenolo.com')}
          >
            <Ionicons name="globe-outline" size={20} color={Colors.white} />
            <Text style={styles.portfolioButtonText}>Visit Portfolio</Text>
            <Ionicons name="open-outline" size={16} color={Colors.white} />
          </TouchableOpacity>

          {/* Contact Info */}
          <View style={styles.contactSection}>
            <TouchableOpacity
              style={styles.contactButton}
              onPress={() => handleOpenLink('mailto:me@rjrenolo.com')}
            >
              <Ionicons name="mail-outline" size={20} color={Colors.primary} />
              <Text style={styles.contactText}>me@rjrenolo.com</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Experience Highlights Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience Highlights</Text>
        <View style={styles.card}>
          <View style={styles.experienceItem}>
            <View style={styles.experienceDot} />
            <View style={styles.experienceContent}>
              <Text style={styles.experienceRole}>Full Stack Website Developer</Text>
              <Text style={styles.experienceCompany}>Rocky Mountain West Insurance</Text>
              <Text style={styles.experienceDate}>January 2022 - Present</Text>
              <Text style={styles.experienceDescription}>
                NextJS, ShadCN, TailwindCSS, Sequelize, PostgreSQL
              </Text>
            </View>
          </View>

          <View style={styles.experienceItem}>
            <View style={styles.experienceDot} />
            <View style={styles.experienceContent}>
              <Text style={styles.experienceRole}>WordPress Website Developer</Text>
              <Text style={styles.experienceCompany}>Webadeptuk</Text>
              <Text style={styles.experienceDate}>June 2020 - January 2022</Text>
              <Text style={styles.experienceDescription}>
                E-commerce solutions, WordPress optimization
              </Text>
            </View>
          </View>

          <View style={styles.experienceItem}>
            <View style={styles.experienceDot} />
            <View style={styles.experienceContent}>
              <Text style={styles.experienceRole}>Frontend Website Developer</Text>
              <Text style={styles.experienceCompany}>SyncSoft Solutions</Text>
              <Text style={styles.experienceDate}>January 2020 - June 2020</Text>
              <Text style={styles.experienceDescription}>
                VueJS, Vuetify, Django REST API, Axios
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Features Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Features</Text>
        <View style={styles.card}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Product browsing with advanced search & filters</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Shopping cart & secure checkout</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Order tracking with real-time updates</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Push notifications for order updates</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Product ratings & reviews</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Wishlist management</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>Customer support ticket system</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.featureText}>User profile & address management</Text>
          </View>
        </View>
      </View>

      {/* Acknowledgments */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acknowledgments</Text>
        <View style={styles.card}>
          <Text style={styles.acknowledgmentText}>
            Built with React Native and Expo for INFO-3173 course project at Fanshawe College.
          </Text>
          <Text style={styles.acknowledgmentText}>
            Special thanks to the instructors and peers who provided guidance throughout this project.
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Made with ❤️ by Jhon Roland Renolo</Text>
        <Text style={styles.copyright}>© 2025 All rights reserved</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerCard: {
    backgroundColor: Colors.white,
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  appTitle: {
    fontSize: Fonts.xxl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  version: {
    fontSize: Fonts.md,
    color: Colors.textSecondary,
  },
  section: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Fonts.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  infoContent: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  infoLabel: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  developerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: Fonts.xl,
    fontWeight: '700',
    color: Colors.white,
  },
  developerInfo: {
    flex: 1,
  },
  developerName: {
    fontSize: Fonts.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  developerTitle: {
    fontSize: Fonts.md,
    color: Colors.textSecondary,
  },
  bio: {
    fontSize: Fonts.md,
    color: Colors.gray700,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  portfolioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  portfolioButtonText: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.white,
  },
  contactSection: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  contactText: {
    fontSize: Fonts.md,
    color: Colors.primary,
    fontWeight: '500',
  },
  experienceItem: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  experienceDot: {
    width: 12,
    height: 12,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    marginTop: 4,
    marginRight: Spacing.md,
  },
  experienceContent: {
    flex: 1,
  },
  experienceRole: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  experienceCompany: {
    fontSize: Fonts.sm,
    color: Colors.primary,
    marginBottom: 2,
  },
  experienceDate: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  experienceDescription: {
    fontSize: Fonts.sm,
    color: Colors.gray600,
    lineHeight: 18,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  featureText: {
    fontSize: Fonts.md,
    color: Colors.text,
    flex: 1,
  },
  acknowledgmentText: {
    fontSize: Fonts.md,
    color: Colors.gray700,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  footerText: {
    fontSize: Fonts.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  copyright: {
    fontSize: Fonts.sm,
    color: Colors.textSecondary,
  },
});
