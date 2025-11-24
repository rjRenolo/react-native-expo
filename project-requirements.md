# E-Commerce App - Complete Project Roadmap

## 🔥 Firebase Services Required
- Firebase Authentication
- Firebase Firestore
- Firebase Storage (for product images)
- Firebase Cloud Messaging (for notifications)

---

# 📱 MOBILE APP (React Native/Expo)

## Phase 1: Project Setup & Authentication (Week 1) ✅ COMPLETE

### 1.1 Initial Setup
- [x] Install required dependencies
  - Firebase SDK
  - React Navigation (native + bottom tabs)
  - Expo notifications
  - Form validation library (Formik/React Hook Form)
  - State management (Context API or Zustand)
- [x] Create folder structure
  ```
  /screens
  /components
  /services
  /contexts
  /utils
  /constants
  ```
- [x] Configure Firebase (firebaseConfig.js)
- [x] Set up environment variables

### 1.2 Authentication System
- [x] Registration screen
  - Email/password registration
  - Input validation (email format, password strength)
  - Email verification implementation
  - Store user details to Firestore (users collection)
- [x] Login screen
  - Email/password login
  - Session management handler
  - Remember me functionality
- [x] Forgot/Reset Password
  - Password reset via email
  - Reset confirmation
- [x] Change Password (Profile section)
- [x] Logout functionality
- [x] Auth state persistence

---

## Phase 2: Bottom Navigation & Product Catalog (Week 2) ✅ COMPLETE

### 2.1 Navigation Setup
- [x] Bottom tab navigation with 4 tabs:
  - Products 🛍️
  - Cart 🛒
  - Profile 👤
  - Notifications 🔔
- [x] Ionicons implementation
- [x] iOS safe area padding

### 2.2 Products Tab
#### Product List Screen
- [x] Display products with client-side filtering (100 products cached)
- [x] Multiple product images support (image carousel)
- [x] Category pills (horizontal scroll)
- [x] Search functionality (live search as you type)
- [x] Sorting options:
  - Price (low to high, high to low with toggle)
  - Name (A-Z)
  - Newest first
  - Rating (high to low)
- [x] Out of stock handling (visual indicator, checkmark/X icons)
- [x] Loading states
- [x] Empty states (no products found)
- [x] Pull to refresh
- [x] 2-column grid view
- [x] Compact list view
- [x] View mode toggle

#### Product Details Screen
- [x] Image gallery/carousel (multiple images with indicators)
- [x] Product information (name, price, description, category, stock)
- [x] Rating and reviews display
- [ ] Add review functionality (Phase 6)
- [ ] Star rating component (Phase 6)
- [x] Add to cart button (disabled if out of stock)
- [x] Add to wishlist button (functional with heart icon)
- [x] Stock availability indicator

#### Wishlist Feature ✅ COMPLETE
- [x] Wishlist screen (accessible from Products tab header)
- [x] Add/remove from wishlist
- [x] Persist wishlist in Firestore (wishlists collection)
- [x] Move to cart from wishlist
- [x] Empty wishlist state
- [x] Real-time wishlist updates
- [x] Heart icon toggle (outline/filled) in ProductDetails
- [x] Out of stock handling in wishlist
- [x] WishlistService with CRUD operations

#### Product Recommendations (Phase 6)
- [ ] Simple recommendation logic (e.g., same category, random popular items)
- [ ] Display on product details screen
- [ ] Display on home/product list

### 2.3 Design Enhancements
- [x] Custom vibrant theme (coral red #FF6B6B primary)
- [x] Subtle elevation/shadows
- [x] Modern border radius
- [x] Category name resolution from Firebase

---

## Phase 3: Shopping Cart & Checkout (Week 3) ✅ COMPLETE

### 3.1 Cart Tab
- [x] Cart items list (FlatList with images, name, price, quantity)
- [x] Add to cart functionality (from ProductDetails with stock validation)
- [x] Remove from cart (with confirmation alert)
- [x] Update item quantities (+ / - buttons with stock validation)
- [x] Total calculation (subtotal, tax, shipping, total)
- [x] Subtotal, tax, shipping display
- [x] Tax calculation (13% HST)
- [x] Shipping calculation ($10 flat rate, free over $50)
- [x] Cart persistence (AsyncStorage per user, auto-save on changes)
- [x] Empty cart state (with "Start Shopping" button)
- [x] Proceed to checkout button
- [x] Cart badge on tab (shows item count)
- [x] Free shipping indicator and progress message

### 3.2 Checkout Process
#### Checkout Screen (Multi-step form)
- [x] Step indicator (1-2-3 circles with labels)
- [x] Step 1: Order Summary Component
  - Review items with images
  - Quantities and prices
  - Subtotal, tax, shipping, total breakdown
- [x] Step 2: Shipping Information Form
  - Name, address, city, province, postal code, phone
  - Form validation (required fields, postal code format)
  - Canadian postal code validation (A1A 1A1 format)
- [x] Step 3: Payment Selection
  - Mock payment form (card number, expiry, CVV, cardholder name)
  - Card number formatting (16 digits with spaces)
  - Expiry date formatting (MM/YY)
  - CVV validation (3-4 digits)
  - Secure payment indicator
- [x] Place Order button (processes order)
- [x] Back/Next navigation buttons
- [x] Order confirmation screen
  - Success icon and message
  - Order number display
  - Confirmation email notification
  - Estimated delivery (3-5 business days)
  - Continue Shopping button
  - View My Orders button
  - Support information
- [x] Stock deduction on order placement (OrderService)
- [x] Loading states during order processing
- [x] Error handling (payment failed, out of stock, etc.)
- [x] Order saved to Firestore with all details
- [x] Cart cleared after successful order
- [x] Navigation structure (CartStack with checkout and confirmation)
- [x] Cart stack resets when switching tabs (prevents showing confirmation on return)

### 3.3 Bonus Features
- [x] Custom Alert System
  - Modern, themed alert component with animations
  - 5 alert types (success, error, warning, info, confirm)
  - Replaced all system alerts throughout the app
  - Compact, refined button design
  - Spring animations and smooth transitions

---

## Phase 4: Profile Tab (Week 4) ✅ COMPLETE

### 4.1 Profile Screens
- [x] Profile Overview
  - Display user info (name, email, phone)
  - Profile picture (optional)
  - Navigation focus listener for live updates
  - Fetch data from Firebase Auth and Firestore
- [x] Update Profile Screen
  - Edit name, phone
  - Email read-only display
  - Form validation (required name, 10-digit phone)
  - Update Firebase Auth displayName
  - Update Firestore users document
  - Success/error alerts
- [x] Change Password
  - Current password verification with reauthentication
  - New password validation with strength indicators (8+ chars, uppercase, lowercase, number)
  - Show/hide toggles for all password fields
  - Confirmation matching
  - Clear fields on success

### 4.2 Order History Screen
- [x] List all user orders with real-time updates (onSnapshot)
- [x] Order status display with color-coded badges (pending, processing, shipped, delivered, cancelled)
- [x] Live updates header badge with green dot
- [x] Auto-refresh when orders change
- [x] Order date, total, items count
- [x] Tap to view order details
- [x] Pull-to-refresh (visual feedback)
- [x] Client-side sorting (newest first)
- [x] Empty state with illustration
- [x] Order Details Screen:
  - Real-time updates with onSnapshot listener
  - "Live" badge in header
  - Items ordered with images (fallback handling for image/imageUrl fields)
  - Quantities and prices
  - Shipping address
  - Payment method (last 4 digits, cardholder name - field compatibility)
  - Order status with color-coded badges
  - Order summary breakdown (subtotal, tax, shipping, total)
  - Reorder functionality (adds all items to cart)
  - Navigate to Products or Cart from reorder alert

### 4.3 Address Management Screen
- [x] List saved addresses sorted by default first
- [x] Default address badge
- [x] Add new address with FAB
- [x] Edit address
- [x] Delete address with confirmation
- [x] Set default address
- [x] Refresh on screen focus
- [x] Empty state with "Add Address" CTA
- [x] Add/Edit Address Form:
  - Full name, street address, city, province, postal code, phone
  - Province as TextInput (accepts any text input)
  - Canadian postal code validation (A1A 1A1 format)
  - Phone validation (10 digits, optional)
  - Set as default checkbox
  - Auto-uppercase for postal code
  - Form validation with helper text

### 4.4 Payment Methods Screen
- [x] List saved payment methods sorted by default first
- [x] Card type icons (generic card icon)
- [x] Last 4 digits and expiry display
- [x] Default payment badge
- [x] Add new payment method with FAB
- [x] Edit payment method
- [x] Remove payment method with confirmation
- [x] Set default payment method
- [x] Refresh on screen focus
- [x] Empty state with "Add Payment Method" CTA
- [x] Security: Only stores last 4 digits, never full card number
- [x] Add/Edit Payment Form:
  - Cardholder name, card number, expiry date (MM/YY format), no card type selector
  - Card number locked in edit mode with lock icon
  - Expiry date as single input (MM/YY with auto-formatting)
  - No CVV field (never stored for PCI compliance)
  - Expiry validation (can't be expired, checks both month and year)
  - Set as default checkbox
  - Security notice about encryption
  - Auto-formatting for card number (spaces every 4 digits)

### 4.5 Checkout Enhancements
- [x] Saved addresses and payment methods integration
- [x] Display saved addresses with radio selection
- [x] Display saved payment methods with radio selection
- [x] Auto-select default address and payment on load
- [x] Auto-fill forms when saved data selected
- [x] Card/address fields become read-only when saved option selected
- [x] CVV always required for security (even with saved cards)
- [x] "Or enter new address/card" dividers
- [x] Helper text when using saved payment method
- [x] Validation handles both new and saved data properly

### 4.6 Order Confirmation Improvements
- [x] View Order Details button navigates to specific order
- [x] Pass both orderId (Firestore doc ID) and orderNumber (display)
- [x] OrderService returns object with orderId and orderNumber
- [x] Direct navigation to OrderDetailsScreen with correct orderId

### 4.7 UI/UX Improvements
- [x] Custom Alert System used throughout all profile screens
- [x] Placeholder text color distinct from input text (Colors.placeholder)
- [x] Added Colors.placeholder to theme (#ADB5BD - lighter gray)
- [x] Updated all form screens to use new placeholder color
- [x] Removed problematic Picker components (replaced with TextInput)
- [x] Consistent form styling across all screens

### 4.8 Help/Support Screen
- [x] Contact support form
- [x] Message list (communication with admin)
- [x] Send message functionality
- [x] Receive messages from admin
- [x] Real-time messaging using Firestore
- [x] Support ticket creation (subject, initial message)
- [x] Support ticket list with unread indicators
- [x] Support chat screen with message bubbles
- [x] Auto-scroll to latest message
- [x] Angular admin support interface
- [x] Admin can view all tickets with filters
- [x] Admin can respond to customer messages
- [x] Real-time updates for both mobile and admin
- [x] Ticket status management (open, in progress, resolved)
- [x] Assign tickets to admin users
- [x] Optional order attachment when creating tickets
- [x] Display attached order information in ticket list and chat
- [x] Navigate to order details from support chat (mobile)
- [x] FAQ section with 19 questions across 6 categories

---

## Phase 5: Notifications Tab (Week 5) ✅ COMPLETE

### 5.1 Notification System
- [x] Setup Expo Push Notifications
- [x] Firebase Cloud Messaging integration (API v1)
- [x] NotificationService.js (push tokens, listeners, Firestore CRUD, badge management)
- [x] Notification screen (list all notifications with real-time updates)
- [x] Notification types:
  - Order placed confirmation
  - Order status updates (processing, shipped, delivered)
  - Order cancellation confirmation
  - Refund processed
  - Support messages received
- [x] Mark as read functionality (individual and mark all)
- [x] Tap to navigate to relevant screen (orders or support chat)
- [x] Pull to refresh
- [x] Empty notifications state
- [x] Loading state with spinner
- [x] Unread count header bar
- [x] Badge count on tab icon
- [x] Icon colors by notification type
- [x] Relative time formatting (Just now, 5m ago, 2h ago, etc.)
- [x] Integration with OrderService (creates notification on order placement)
- [x] Integration with SupportService (creates notification on admin messages)

---

## Phase 6: Additional Features & Polish (Week 6)

### 6.1 Caching Implementation
- [ ] Cache product images
- [ ] Cache product data
- [ ] Cache user data
- [ ] Implement cache invalidation strategy

### 6.2 Error Handling
- [ ] Global error boundary
- [ ] Network error handling
- [ ] Form validation errors
- [ ] Toast/Snackbar notifications for errors
- [ ] Retry mechanisms

### 6.3 Loading States
- [ ] Skeleton loaders for lists
- [ ] Spinner for actions (add to cart, checkout, etc.)
- [ ] Progress indicators

### 6.4 Empty States
- [ ] Empty cart
- [ ] No orders yet
- [ ] No notifications
- [ ] No products found
- [ ] Empty wishlist
- [ ] No addresses saved

---

# 🖥️ ANGULAR ADMIN APP (Version 21)

## Phase 7: Angular Setup (Week 7)

### 7.1 Project Initialization
- [x] Create Angular 20 project (ecommerce-dashboard)
- [x] Install and configure Tailwind CSS
- [x] Install Firebase SDK (using direct Firebase SDK instead of AngularFire)
- [x] Setup project structure
  ```
  /src/app
    /core (services, guards, interceptors)
    /shared (components, directives, pipes)
    /features
      /auth
      /dashboard
      /products
      /orders
      /users
      /inventory
      /support
      /analytics
    /models
    /environments
  ```
- [x] Configure Firebase
- [x] Setup routing with lazy loading

### 7.2 Authentication & Authorization
- [x] Login screen
- [x] Firebase Authentication integration (using Firebase SDK directly)
- [x] Firebase service wrapper
- [x] Auth service with Firebase methods
- [x] User roles implementation:
  - Admin (full access)
  - Product Manager (products, inventory)
  - Order Manager (orders, order status)
- [x] Role-based route guards
- [x] Session management
- [x] Logout functionality

---

## Phase 8: Dashboard & Analytics (Week 8)

### 8.1 Dashboard Screen
- [x] Key metrics cards:
  - Total revenue (today, this week, this month)
  - Total orders (today, this week, this month)
  - Total customers
  - Total products
  - Low stock items count
  - Pending orders count
  - Average order value
- [ ] Quick actions (add product, view orders, etc.)
- [x] Recent orders list
- [x] Top selling products

### 8.2 Analytics Screen
- [ ] Sales chart (line/bar chart)
- [ ] Time frame selector:
  - Daily (last 7 days)
  - Weekly (last 4 weeks)
  - Monthly (last 12 months)
  - Yearly
  - Custom date range
- [ ] Revenue breakdown by category
- [ ] Order status distribution (pie chart)
- [ ] Customer growth chart
- [ ] Product performance table
- [ ] Export charts as images (optional)

---

## Phase 9: Product Management (Week 9)

### 9.1 Products CRUD
- [x] Product list with pagination
- [x] Search and filter products
- [x] Sort by various fields
- [x] Add new product
  - Form with validation
  - Multiple image upload to Firebase Storage
  - Category, price, stock, description
- [x] Edit product
  - Update all fields
  - Replace/add images
- [x] Delete product (soft delete or hard delete)
- [x] Bulk operations:
  - Bulk delete
  - Bulk update (price, category, stock)
  - Bulk publish/unpublish
- [x] Product preview
- [x] Stock level indicators (out of stock, low stock)

### 9.2 Category Management
- [x] List categories
- [x] Add category
- [x] Edit category
- [x] Delete category (if no products)

---

## Phase 10: Order Management (Week 10)

### 10.1 Orders Dashboard
- [x] Order list with pagination
- [x] Filter by status, date range, customer
- [x] Search by order ID, customer name
- [x] Order status badges (color-coded)

### 10.2 Order Details
- [x] View order details
  - Customer info
  - Items ordered
  - Shipping address
  - Payment info
  - Order totals
- [x] Update order status
  - Pending → Processing → Shipped → Delivered
  - Trigger notification to customer on status change
- [x] Order timeline/history
- [x] Cancel order (if pending/processing)
  - Stock reversal
  - Refund initiation
  - Customer notification

### 10.3 Refund Management
- [ ] Refund request list
- [ ] Process refund
  - Refund amount calculation
  - Refund status (pending, processed, rejected)
  - Notification to customer
- [ ] Refund history

---

## Phase 11: Inventory Management (Week 11)

### 11.1 Inventory Screen
- [ ] Stock levels for all products
- [ ] Low stock indicators
- [ ] Out of stock items
- [ ] Stock adjustment functionality
  - Add stock
  - Remove stock
  - Set stock level
- [ ] Stock history/audit log
- [ ] Inventory value calculation

---

## Phase 12: User Management (Week 12)

### 12.1 Customer Management
- [x] List all customers
- [x] Search customers
- [x] Filter by registration date, order count
- [x] View customer details
  - Profile info
  - Order history
  - Total spent
  - Address book
- [x] Suspend/Activate customer account
- [ ] Customer activity log

### 12.2 Admin User Management
- [x] List admin users
- [x] Add new admin user
- [x] Assign roles (Admin, Product Manager, Order Manager)
- [x] Edit admin user
- [x] Deactivate admin user

---

## Phase 13: Customer Support System (Week 13)

### 13.1 Support/Messaging
- [ ] Support ticket list
- [ ] Filter by status (open, in progress, resolved)
- [ ] View conversation thread
- [ ] Reply to customer messages
- [ ] Real-time updates (Firestore listeners)
- [ ] Mark ticket as resolved
- [ ] Assign ticket to admin user
- [ ] Customer info sidebar

---

## Phase 14: Audit Logs & Security (Week 14)

### 14.1 Audit Logs
- [ ] Log all admin actions:
  - Product created/updated/deleted
  - Order status changed
  - User role changed
  - Stock adjusted
  - Refund processed
- [ ] Audit log viewer
  - Filter by admin user, action type, date range
  - Search functionality
- [ ] Export audit logs

### 14.2 Firebase Security Rules
- [ ] Firestore security rules:
  - Users collection (user can read/write own data)
  - Products collection (read: all, write: admin/product manager)
  - Orders collection (read: own orders or admin, write: restricted)
  - Reviews collection (write: authenticated users)
  - Support messages (read/write: own messages or admin)
- [ ] Storage security rules:
  - Product images (read: all, write: admin/product manager)
  - User profile images (read: all, write: own image)

### 14.3 Rate Limiting
- [ ] Implement rate limiting for:
  - Login attempts (5 per 15 minutes)
  - Registration (3 per hour per IP)
  - Add to cart (30 per minute)
  - Order placement (5 per hour per user)
  - API calls (100 per minute per user)
- [ ] Use Firebase Functions or client-side throttling
- [ ] Display rate limit errors to user

---

## Phase 15: Testing & Optimization (Week 15)

### 15.1 Mobile App
- [ ] Test all user flows
- [ ] Test on iOS and Android
- [ ] Performance testing (pagination, caching)
- [ ] Fix bugs
- [ ] Optimize re-renders
- [ ] Test notifications on real devices

### 15.2 Angular App
- [ ] Test all CRUD operations
- [ ] Test role-based access
- [ ] Test bulk operations
- [ ] Fix bugs
- [ ] Optimize queries (Firestore indexes)

### 15.3 Integration Testing
- [ ] Test mobile app + admin app workflows
- [ ] Test notification delivery
- [ ] Test real-time messaging
- [ ] Test stock synchronization
- [ ] Test order flow end-to-end

---

## Phase 16: Documentation & Deployment (Week 16)

### 16.1 Documentation
- [ ] README files for both apps
- [ ] Setup instructions
- [ ] Firebase configuration guide
- [ ] API documentation (Firestore collections structure)
- [ ] User guide (optional)

### 16.2 Deployment
- [ ] Deploy Angular app (Firebase Hosting or Vercel)
- [ ] Configure Firebase for production
- [ ] Test production builds
- [ ] Create demo accounts (admin, customer)

---

# 📊 DATABASE SCHEMA (Firestore Collections)

## Collections Structure

### users
```
{
  uid: string (document ID),
  email: string,
  displayName: string,
  phoneNumber: string,
  photoURL: string,
  role: string, // 'customer', 'admin', 'product_manager', 'order_manager'
  createdAt: timestamp,
  updatedAt: timestamp,
  emailVerified: boolean
}
```

### products
```
{
  id: string (auto-generated),
  name: string,
  description: string,
  category: string,
  price: number,
  stock: number,
  images: string[], // array of Firebase Storage URLs
  rating: number, // average rating
  reviewCount: number,
  isActive: boolean,
  createdAt: timestamp,
  updatedAt: timestamp,
  createdBy: string // admin uid
}
```

### reviews
```
{
  id: string,
  productId: string,
  userId: string,
  userName: string,
  rating: number, // 1-5
  comment: string,
  createdAt: timestamp
}
```

### categories
```
{
  id: string,
  name: string,
  description: string,
  createdAt: timestamp
}
```

### cart (subcollection under users)
```
users/{userId}/cart/{productId}
{
  productId: string,
  quantity: number,
  addedAt: timestamp
}
```

### wishlist (subcollection under users)
```
users/{userId}/wishlist/{productId}
{
  productId: string,
  addedAt: timestamp
}
```

### addresses (subcollection under users)
```
users/{userId}/addresses/{addressId}
{
  id: string,
  name: string,
  street: string,
  city: string,
  province: string,
  postalCode: string,
  phoneNumber: string,
  isDefault: boolean
}
```

### paymentMethods (subcollection under users)
```
users/{userId}/paymentMethods/{cardId}
{
  id: string,
  cardLast4: string,
  cardType: string, // visa, mastercard, etc.
  expiryMonth: number,
  expiryYear: number,
  cardholderName: string,
  isDefault: boolean
}
```

### orders
```
{
  id: string (auto-generated),
  orderNumber: string, // e.g., ORD-20250119-001
  userId: string,
  userEmail: string,
  userName: string,
  items: [
    {
      productId: string,
      productName: string,
      price: number,
      quantity: number,
      imageUrl: string
    }
  ],
  subtotal: number,
  tax: number,
  shipping: number,
  total: number,
  shippingAddress: {
    name: string,
    street: string,
    city: string,
    province: string,
    postalCode: string,
    phoneNumber: string
  },
  paymentMethod: {
    cardLast4: string,
    cardType: string
  },
  status: string, // 'pending', 'processing', 'shipped', 'delivered', 'cancelled'
  statusHistory: [
    {
      status: string,
      timestamp: timestamp,
      updatedBy: string // admin uid or 'system'
    }
  ],
  deliveryEstimate: string, // e.g., "3-5 business days"
  trackingNumber: string,
  createdAt: timestamp,
  updatedAt: timestamp,
  cancelledAt: timestamp,
  cancelReason: string
}
```

### refunds
```
{
  id: string,
  orderId: string,
  userId: string,
  amount: number,
  reason: string,
  status: string, // 'pending', 'processed', 'rejected'
  processedBy: string, // admin uid
  processedAt: timestamp,
  createdAt: timestamp
}
```

### notifications
```
{
  id: string,
  userId: string,
  type: string, // 'order_placed', 'order_processing', 'order_shipped', 'order_delivered', 'order_cancelled', 'refund_processed', 'support_message'
  title: string,
  message: string,
  orderId: string, // optional
  isRead: boolean,
  createdAt: timestamp
}
```

### supportMessages
```
{
  id: string,
  ticketId: string,
  userId: string,
  userName: string,
  userEmail: string,
  status: string, // 'open', 'in_progress', 'resolved'
  assignedTo: string, // admin uid
  messages: [
    {
      senderId: string,
      senderName: string,
      senderType: string, // 'customer', 'admin'
      message: string,
      timestamp: timestamp
    }
  ],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### auditLogs
```
{
  id: string,
  adminId: string,
  adminEmail: string,
  action: string, // 'product_created', 'product_updated', 'order_status_changed', etc.
  entityType: string, // 'product', 'order', 'user', 'refund'
  entityId: string,
  details: object, // additional details about the action
  timestamp: timestamp
}
```

### inventoryHistory
```
{
  id: string,
  productId: string,
  productName: string,
  action: string, // 'added', 'removed', 'adjusted', 'order_placed', 'order_cancelled'
  quantityChange: number, // +/- value
  previousStock: number,
  newStock: number,
  reason: string,
  performedBy: string, // admin uid or 'system'
  orderId: string, // if related to order
  timestamp: timestamp
}
```

---

# 🔒 FIREBASE SECURITY RULES

## Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin'];
    }
    
    function isProductManager() {
      return isAuthenticated() && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'product_manager'];
    }
    
    function isOrderManager() {
      return isAuthenticated() && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'order_manager'];
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      allow create: if isAuthenticated();
      allow update: if isOwner(userId) || isAdmin();
      allow delete: if false; // no account deletion
      
      // Subcollections
      match /cart/{item} {
        allow read, write: if isOwner(userId);
      }
      
      match /wishlist/{item} {
        allow read, write: if isOwner(userId);
      }
      
      match /addresses/{addressId} {
        allow read, write: if isOwner(userId);
      }
      
      match /paymentMethods/{cardId} {
        allow read, write: if isOwner(userId);
      }
    }
    
    // Products collection
    match /products/{productId} {
      allow read: if true; // public read
      allow create, update, delete: if isProductManager();
    }
    
    // Categories collection
    match /categories/{categoryId} {
      allow read: if true;
      allow create, update, delete: if isProductManager();
    }
    
    // Reviews collection
    match /reviews/{reviewId} {
      allow read: if true;
      allow create: if isAuthenticated() && request.auth.uid == request.resource.data.userId;
      allow update, delete: if isAuthenticated() && request.auth.uid == resource.data.userId;
    }
    
    // Orders collection
    match /orders/{orderId} {
      allow read: if isOwner(resource.data.userId) || isAdmin() || isOrderManager();
      allow create: if isAuthenticated() && request.auth.uid == request.resource.data.userId;
      allow update: if isOrderManager() || isAdmin();
      allow delete: if false;
    }
    
    // Refunds collection
    match /refunds/{refundId} {
      allow read: if isOwner(resource.data.userId) || isAdmin() || isOrderManager();
      allow create: if isOwner(request.resource.data.userId);
      allow update: if isOrderManager() || isAdmin();
      allow delete: if false;
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      allow read, update: if isOwner(resource.data.userId);
      allow create: if isAdmin() || isOrderManager(); // only admins can create notifications
      allow delete: if isOwner(resource.data.userId);
    }
    
    // Support messages collection
    match /supportMessages/{ticketId} {
      allow read: if isOwner(resource.data.userId) || isAdmin();
      allow create: if isAuthenticated();
      allow update: if isOwner(resource.data.userId) || isAdmin();
      allow delete: if false;
    }
    
    // Audit logs collection
    match /auditLogs/{logId} {
      allow read: if isAdmin();
      allow write: if false; // only system can write (via Cloud Functions)
    }
    
    // Inventory history collection
    match /inventoryHistory/{historyId} {
      allow read: if isProductManager() || isAdmin();
      allow write: if false; // only system can write
    }
  }
}
```

## Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Product images
    match /products/{productId}/{allPaths=**} {
      allow read: if true; // public read
      allow write: if request.auth != null && 
        firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role in ['admin', 'product_manager'];
    }
    
    // User profile images
    match /users/{userId}/profile/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

# ⚡ RATE LIMITING STRATEGY

## Client-Side Throttling (React Native)
- Use lodash.throttle or debounce for search inputs
- Implement request queue for cart operations
- Add cooldown periods for order placement

## Firebase Functions (Optional - for production)
- Implement Cloud Functions to track request counts
- Store request counts in Firestore with TTL
- Return 429 (Too Many Requests) when limits exceeded

## Suggested Implementation:
```javascript
// Example structure in Firestore
rateLimits/{userId}/actions/{actionType}
{
  count: number,
  windowStart: timestamp,
  windowDuration: number // in seconds
}
```

---

# 📅 ESTIMATED TIMELINE: 16 Weeks

**Week 1:** Mobile setup + Auth  
**Week 2:** Products & Navigation  
**Week 3:** Cart & Checkout  
**Week 4:** Profile & Orders  
**Week 5:** Notifications  
**Week 6:** Polish & Caching  
**Week 7:** Angular setup + Auth  
**Week 8:** Dashboard & Analytics  
**Week 9:** Product Management  
**Week 10:** Order Management  
**Week 11:** Inventory  
**Week 12:** User Management  
**Week 13:** Support System  
**Week 14:** Audit & Security  
**Week 15:** Testing  
**Week 16:** Documentation & Deployment  

---

# 🎯 DELIVERABLES

## Mobile App
✅ Fully functional React Native e-commerce app  
✅ Authentication with email verification  
✅ Product browsing with search, filters, sorting  
✅ Shopping cart with tax and shipping calculation  
✅ Checkout process with mock payment  
✅ Order management with status tracking  
✅ Profile management  
✅ Wishlist functionality  
✅ Rating and reviews  
✅ Push notifications  
✅ Customer support messaging  

## Angular Admin App
✅ Admin dashboard with analytics  
✅ Product management (CRUD + bulk operations)  
✅ Order management with status updates  
✅ Inventory management  
✅ User management  
✅ Customer support system  
✅ Audit logs  
✅ Role-based access control  

## Security & Performance
✅ Firebase security rules  
✅ Rate limiting  
✅ Pagination  
✅ Caching  
✅ Error handling  
✅ Loading states  

---

# 📝 NOTES

- This is a **sample e-commerce project for school submission**
- No real payment processing (mock payment only)
- No payment gateway integration (Stripe, PayPal, etc.)
- Email verification and notifications depend on Firebase Email/Auth configuration
- Refund process is tracked but no real money is processed
- Delivery estimates are sample values
- Product recommendations use simple logic (not advanced algorithms)
- No offline support
- No image optimization
- No accessibility features (due to time constraints)
- User accounts are permanent (no deletion)
- All notifications are sent (no user preferences)

---

**Good luck with your project! 🚀**