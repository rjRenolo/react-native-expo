import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

const faqData = [
  {
    id: '1',
    category: 'Orders',
    question: 'How do I track my order?',
    answer: 'You can track your order by going to Profile > Order History and tapping on your order. You\'ll see the current status and tracking information if available.',
  },
  {
    id: '2',
    category: 'Orders',
    question: 'Can I cancel my order?',
    answer: 'Yes, you can cancel your order if it\'s still in "Pending" or "Processing" status. Go to Order Details and tap the Cancel Order button. Once shipped, orders cannot be cancelled.',
  },
  {
    id: '3',
    category: 'Orders',
    question: 'How long does delivery take?',
    answer: 'Standard delivery takes 3-5 business days. You\'ll receive a confirmation email with your estimated delivery date when your order is placed.',
  },
  {
    id: '4',
    category: 'Orders',
    question: 'What if I receive a damaged item?',
    answer: 'If you receive a damaged item, please contact our support team immediately with photos of the damage. We\'ll arrange a replacement or refund.',
  },
  {
    id: '5',
    category: 'Shipping',
    question: 'Do you offer free shipping?',
    answer: 'Yes! We offer free shipping on all orders over $50. Orders under $50 have a flat rate shipping fee of $10.',
  },
  {
    id: '6',
    category: 'Shipping',
    question: 'Do you ship internationally?',
    answer: 'Currently, we only ship within Canada. International shipping will be available in the future.',
  },
  {
    id: '7',
    category: 'Payments',
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards including Visa, Mastercard, and American Express. All payments are securely processed.',
  },
  {
    id: '8',
    category: 'Payments',
    question: 'Is my payment information secure?',
    answer: 'Yes, we use industry-standard encryption to protect your payment information. We never store your full card number, only the last 4 digits for your reference.',
  },
  {
    id: '9',
    category: 'Payments',
    question: 'Can I save my payment method?',
    answer: 'Yes! You can save payment methods in Profile > Payment Methods for faster checkout. You can manage and delete saved cards anytime.',
  },
  {
    id: '10',
    category: 'Returns',
    question: 'What is your return policy?',
    answer: 'We accept returns within 30 days of delivery. Items must be unused and in original packaging. Contact support to initiate a return.',
  },
  {
    id: '11',
    category: 'Returns',
    question: 'How do I return an item?',
    answer: 'Contact our support team with your order number and reason for return. We\'ll provide you with return instructions and a prepaid shipping label.',
  },
  {
    id: '12',
    category: 'Returns',
    question: 'When will I receive my refund?',
    answer: 'Refunds are processed within 5-7 business days after we receive your return. You\'ll receive a confirmation email once the refund is processed.',
  },
  {
    id: '13',
    category: 'Account',
    question: 'How do I reset my password?',
    answer: 'On the login screen, tap "Forgot Password?" and enter your email. You\'ll receive a password reset link via email.',
  },
  {
    id: '14',
    category: 'Account',
    question: 'Can I change my email address?',
    answer: 'Your email address is currently read-only. If you need to change it, please contact our support team for assistance.',
  },
  {
    id: '15',
    category: 'Account',
    question: 'How do I update my profile information?',
    answer: 'Go to Profile > Edit Profile to update your name and phone number. You can also manage your addresses and payment methods from the Profile screen.',
  },
  {
    id: '16',
    category: 'Products',
    question: 'How do I know if a product is in stock?',
    answer: 'Stock availability is shown on each product page. If an item is out of stock, the "Add to Cart" button will be disabled.',
  },
  {
    id: '17',
    category: 'Products',
    question: 'Can I save items for later?',
    answer: 'Yes, you can add items to your cart and they\'ll be saved automatically. Your cart syncs across all your devices.',
  },
  {
    id: '18',
    category: 'Support',
    question: 'How do I contact customer support?',
    answer: 'Go to Profile > Help & Support to create a support ticket. Our team typically responds within 24 hours. You can also track all your support conversations in one place.',
  },
  {
    id: '19',
    category: 'Support',
    question: 'What are your support hours?',
    answer: 'Our support team is available Monday to Friday, 9 AM - 6 PM EST. Messages sent outside these hours will be answered on the next business day.',
  },
];

export default function FAQScreen({ navigation }) {
  const [expandedId, setExpandedId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...new Set(faqData.map(item => item.category))];

  const filteredFAQs = selectedCategory === 'All'
    ? faqData
    : faqData.filter(item => item.category === selectedCategory);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* FAQ List */}
      <ScrollView
        style={styles.faqList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.faqContent}
      >
        <View style={styles.header}>
          <Ionicons name="help-circle" size={32} color={Colors.primary} />
          <Text style={styles.headerTitle}>Frequently Asked Questions</Text>
          <Text style={styles.headerSubtitle}>
            Find answers to common questions below
          </Text>
        </View>

        {filteredFAQs.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.faqItem}
            onPress={() => toggleExpand(item.id)}
            activeOpacity={0.7}
          >
            <View style={styles.faqHeader}>
              <View style={styles.faqHeaderLeft}>
                <Text style={styles.categoryBadge}>{item.category}</Text>
                <Text style={styles.question}>{item.question}</Text>
              </View>
              <Ionicons
                name={expandedId === item.id ? 'chevron-up' : 'chevron-down'}
                size={24}
                color={Colors.gray500}
              />
            </View>

            {expandedId === item.id && (
              <View style={styles.answerContainer}>
                <Text style={styles.answer}>{item.answer}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* Still Need Help */}
        <View style={styles.helpCard}>
          <Ionicons name="chatbubbles" size={40} color={Colors.primary} />
          <Text style={styles.helpTitle}>Still need help?</Text>
          <Text style={styles.helpText}>
            Can't find what you're looking for? Our support team is here to help!
          </Text>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => navigation.navigate('Support')}
          >
            <Ionicons name="mail" size={20} color={Colors.white} />
            <Text style={styles.contactButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  categoryScroll: {
    flexGrow: 0,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray200,
  },
  categoryContent: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  categoryButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
    marginRight: Spacing.sm,
  },
  categoryButtonActive: {
    backgroundColor: Colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray700,
  },
  categoryTextActive: {
    color: Colors.white,
  },
  faqList: {
    flex: 1,
  },
  faqContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.gray600,
    textAlign: 'center',
  },
  faqItem: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  faqHeaderLeft: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  categoryBadge: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  question: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 22,
  },
  answerContainer: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.gray200,
  },
  answer: {
    fontSize: 14,
    color: Colors.gray700,
    lineHeight: 22,
  },
  helpCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginTop: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  helpTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  helpText: {
    fontSize: 14,
    color: Colors.gray600,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  contactButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
});
