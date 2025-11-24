# Product Rating System

## Overview
Complete product rating and review system that allows users to rate products only after delivery, with automatic rating calculation.

## Key Features

### 1. **Rating Eligibility**
- ✅ Users can ONLY rate products from **delivered orders**
- ✅ One rating per product per order (can update existing rating)
- ✅ Rating validation: Must be between 1-5 stars
- ✅ Optional text review (max 500 characters)

### 2. **Automatic Calculation**
- ✅ Product rating automatically recalculates when new ratings added
- ✅ Review count automatically updates
- ✅ Uses Firestore transactions for data consistency
- ✅ Average rating displayed on product details

### 3. **User Interface**

#### Order Details Screen
- **Rate buttons** appear on delivered orders only
- Shows existing rating with ⭐ emoji if already rated
- "Rate" button for new ratings
- "Edit" button (with gold star icon) for updating existing ratings

#### Rating Modal
- 5-star interactive rating selector
- Optional review text input with character counter (500 max)
- Product info displayed (image + name)
- Rating quality labels: Poor, Fair, Good, Very Good, Excellent
- Update or Submit button based on existing rating

#### Product Details Screen
- Customer reviews section with actual user ratings
- Each review shows:
  - User avatar with initial
  - User name
  - Star rating (visual)
  - Review date
  - Review text (if provided)
- Empty state for products with no reviews

## Database Structure

### Collections

#### `ratings` Collection
```javascript
{
  userId: string,           // User who rated
  productId: string,        // Product being rated
  orderId: string,          // Order ID (ensures one rating per order)
  rating: number,           // 1-5 stars
  review: string,           // Optional review text
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### `products` Collection (Updated Fields)
```javascript
{
  // ... existing fields
  rating: number,           // Average rating (auto-calculated)
  reviewCount: number       // Total reviews (auto-calculated)
}
```

## Rating Service API

### `addRating(userId, productId, orderId, rating, review)`
Adds new rating or updates existing one. Automatically triggers rating recalculation.

### `recalculateProductRating(productId)`
Recalculates product's average rating and review count using Firestore transaction.

### `getUserRating(userId, productId, orderId)`
Gets user's rating for specific product from specific order.

### `getProductRatings(productId, limit)`
Gets all ratings for a product with user details, sorted by newest first.

### `canUserRateProduct(userId, productId, orderId)`
Validates if user can rate product (checks if order is delivered).

### `getRateableProducts(userId)`
Gets all products from delivered orders that user can rate.

## Usage Flow

1. **User receives delivered order**
2. **Opens Order Details** → Sees "Rate" buttons on each product
3. **Taps Rate button** → Rating modal opens
4. **Selects stars (1-5)** → Required
5. **Writes review** → Optional
6. **Taps Submit** → Rating saved to Firestore
7. **Product rating auto-updates** → Average calculated
8. **Rating appears** on Product Details page

## Rating Protection

✅ **Can't rate before delivery** - Order status must be "delivered"
✅ **One rating per order** - Prevents spam from same order
✅ **Can update rating** - Users can change their mind
✅ **Transaction-safe** - Rating calculation uses Firestore transactions
✅ **Validated input** - Rating must be 1-5, review max 500 chars

## Visual Indicators

- 🟦 **Blue "Rate" button** - No rating yet
- 🟨 **Gold "Edit" button with ⭐** - Already rated
- ⭐ **Star emoji + number** - Shows existing rating on order item
- 📊 **Average rating** - Displayed on product card and details

## Testing Checklist

- [ ] Rate product from pending order → Should not show rate button
- [ ] Rate product from delivered order → Should show rate button
- [ ] Submit rating without stars → Should be disabled
- [ ] Submit rating with stars → Should save successfully
- [ ] Edit existing rating → Should update, not duplicate
- [ ] View product reviews → Should show all ratings
- [ ] Check product rating → Should show updated average
- [ ] Check review count → Should match number of ratings

## Future Enhancements

- [ ] Rating moderation (admin approval)
- [ ] Helpful/unhelpful votes on reviews
- [ ] Photo uploads with reviews
- [ ] Verified purchase badge
- [ ] Sort/filter reviews (most helpful, recent, high/low rating)
- [ ] Reply to reviews (admin/seller)
