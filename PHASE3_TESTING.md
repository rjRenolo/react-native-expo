# Phase 3 Testing Guide - Shopping Cart & Checkout

## 🎉 Phase 3 Complete!

All shopping cart and checkout features have been implemented. Here's what to test:

---

## ✅ Features Implemented

### 1. **CartContext** (Global State Management)
- ✓ Add items to cart with quantity
- ✓ Remove items from cart
- ✓ Update item quantities
- ✓ Clear cart
- ✓ Calculate subtotal, tax (13% HST), shipping ($10 or free over $50), total
- ✓ Get total item count for badge
- ✓ AsyncStorage persistence per user
- ✓ Auto-save on changes

### 2. **ProductDetailsScreen** (Add to Cart)
- ✓ "Add to Cart" button now functional (replaces placeholder alert)
- ✓ Stock validation (prevents adding out of stock items)
- ✓ Success alert with "Continue Shopping" or "View Cart" options
- ✓ Real-time cart badge update

### 3. **CartScreen** (Shopping Cart)
- ✓ FlatList of cart items with:
  - Product image
  - Name and price
  - Quantity controls (+ / -)
  - Remove button
  - Item total
- ✓ Stock validation on quantity increase
- ✓ Confirmation alert before removing item
- ✓ Summary section:
  - Subtotal
  - Tax (13% HST)
  - Shipping ($10 or FREE over $50)
  - Total
- ✓ Free shipping indicator and progress
- ✓ Empty cart state with "Start Shopping" button
- ✓ "Proceed to Checkout" button at bottom

### 4. **CheckoutScreen** (3-Step Checkout)
- ✓ Step indicator showing current step (1-2-3)
- ✓ **Step 1: Order Summary**
  - Review all cart items
  - Show quantities and prices
  - Display totals breakdown
- ✓ **Step 2: Shipping Information**
  - Full name, phone, address
  - City, province, postal code
  - Canadian postal code validation (A1A 1A1)
  - All fields required
- ✓ **Step 3: Payment Information**
  - Card number (16 digits with auto-formatting)
  - Expiry date (MM/YY format)
  - CVV (3-4 digits)
  - Name on card
  - Secure payment indicator
- ✓ Back/Next navigation buttons
- ✓ Form validation on each step
- ✓ Loading state during processing

### 5. **OrderService** (Backend Operations)
- ✓ `createOrder()` - Saves order to Firestore with:
  - User ID and email
  - Items with product details
  - Totals (subtotal, tax, shipping, total)
  - Shipping address
  - Payment method (last 4 digits only)
  - Status and timestamps
  - Auto-generated order number (ORD-XXXXX)
- ✓ `deductStock()` - Updates product stock in Firestore
- ✓ Error handling and validation

### 6. **OrderConfirmationScreen**
- ✓ Success icon and message
- ✓ Order number display
- ✓ Order confirmation notification
- ✓ Estimated delivery (3-5 business days)
- ✓ Track order information
- ✓ "Continue Shopping" button → Products tab
- ✓ "View My Orders" button → Profile tab
- ✓ Support information card
- ✓ No back navigation (order complete)

### 7. **Navigation Updates**
- ✓ CartStack created with:
  - CartList (main cart screen)
  - Checkout (3-step form)
  - OrderConfirmation (success screen)
- ✓ Cart tab badge shows item count
- ✓ Proper tab navigation from confirmation screen

### 8. **Theme Enhancements**
- ✓ Added `successLight` color (#D3F9D8)
- ✓ Added semantic colors (text, textSecondary, border, etc.)
- ✓ Consistent styling across all screens

---

## 🧪 Testing Checklist

### Test 1: Add to Cart
1. Browse products
2. Open product details
3. Click "Add to Cart"
4. Verify success alert appears
5. Check cart badge shows "1"
6. Choose "View Cart" → should navigate to cart
7. Verify item appears in cart

### Test 2: Cart Management
1. Add multiple products to cart
2. Test quantity increase/decrease
3. Try to add more than stock (should show alert)
4. Remove an item (should show confirmation)
5. Verify totals update correctly
6. Check free shipping indicator:
   - Under $50: Shows "$10.00" shipping
   - Over $50: Shows "FREE" shipping

### Test 3: Checkout Flow
1. Add items to cart (total > $50 for free shipping test)
2. Click "Proceed to Checkout"
3. **Step 1**: Review order summary → Click "Next"
4. **Step 2**: Fill shipping info:
   - Try invalid postal code (should fail)
   - Fill all required fields → Click "Next"
5. **Step 3**: Fill payment info:
   - Card number: 4532 1234 5678 9010 (auto-formats)
   - Expiry: 12/25 (auto-formats MM/YY)
   - CVV: 123
   - Name: Test User
6. Click "Place Order"
7. Wait for processing
8. Verify order confirmation appears

### Test 4: Order Confirmation
1. Check order number is displayed
2. Click "Continue Shopping" → should go to Products
3. Go back to cart → should be empty
4. Add new items, checkout again
5. Click "View My Orders" → should go to Profile

### Test 5: Cart Persistence
1. Add items to cart
2. Close app completely
3. Reopen app
4. Check cart still has items
5. Logout and login → cart should be user-specific

### Test 6: Stock Deduction
1. Note a product's stock level in Firestore
2. Add that product to cart and place order
3. Check Firestore → stock should be reduced
4. If stock reaches 0, product should show "Out of Stock"

### Test 7: Firestore Data
Check Firestore console for:
1. **orders** collection:
   - Order number
   - User ID
   - Items array
   - Totals
   - Shipping address
   - Payment method (last 4 digits only)
   - Status: "pending"
   - Timestamps
2. **products** collection:
   - Stock decremented correctly

### Test 8: Edge Cases
1. Try to checkout with empty cart (button disabled)
2. Add item, logout, login → cart should persist per user
3. Fill shipping form halfway, go back → data should persist in form
4. Internet connection loss during order → error handling
5. Add last item in stock, try to add more → validation

---

## 🐛 Known Limitations

1. **Payment**: Mock payment only (no real gateway)
2. **Order tracking**: View order history not yet implemented (Phase 4)
3. **Address book**: Only single address per checkout (Phase 4 will add saved addresses)
4. **Promo codes**: Not implemented (could be Phase 6)
5. **Luhn algorithm**: Card validation is format-only, not using Luhn algorithm yet

---

## 📂 Files Created/Modified

### New Files:
- `contexts/CartContext.js` - Cart state management
- `screens/CheckoutScreen.js` - 3-step checkout flow
- `screens/OrderConfirmationScreen.js` - Order success screen
- `services/OrderService.js` - Firestore order operations

### Modified Files:
- `App.js` - Navigation updates (CartStack, AuthStack)
- `screens/ProductDetailsScreen.js` - Add to cart implementation
- `screens/CartScreen.js` - Complete cart UI rebuild
- `constants/theme.js` - New color constants
- `project-requirements.md` - Roadmap updated

---

## 🎯 Next Steps (Phase 4)

Phase 4 will focus on the **Profile Tab**:
- Order history (fetch and display user's orders)
- Order details screen (track order status)
- Saved addresses management
- Payment methods management
- Account settings
- Support/help section

---

## 💡 Tips for Testing

1. **Use real Firebase project**: Ensure products have stock and proper data
2. **Test on both iOS and Android**: Navigation might behave differently
3. **Clear AsyncStorage**: To test fresh cart state
4. **Check console logs**: OrderService logs errors
5. **Monitor Firestore**: Watch real-time updates during testing

---

## ✨ Great Work!

Phase 3 is complete with a fully functional shopping cart and checkout system! 🎉

The app now has:
- ✅ Authentication (Phase 1)
- ✅ Product catalog with advanced filtering (Phase 2)
- ✅ Shopping cart and checkout (Phase 3)

Ready for Phase 4: Profile & Order Management!
