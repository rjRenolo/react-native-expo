# Seed Data Script

This script populates your Firebase database with sample categories and products.

## What it creates:

**6 Categories:**
- Electronics
- Clothing
- Home & Kitchen
- Books
- Sports & Outdoors
- Toys & Games

**18 Products** (3 per category) with:
- Product name and description
- Price and stock
- Placeholder images from picsum.photos
- Active status

## How to use:

### Step 1: Get your admin UID

1. Go to your Angular app at http://localhost:4200
2. Open browser console (F12)
3. Login as admin
4. Run this in console:
   ```javascript
   localStorage.getItem('firebase:authUser:AIzaSyCO7xVFZ-ziiJ-9fOWa-RppTfCsHvppfHU:[DEFAULT]')
   ```
5. Copy the `uid` value from the JSON output

### Step 2: Update the script

1. Open `scripts/seed-data.js`
2. Find line with `const adminUid = 'ADMIN_UID_HERE';`
3. Replace `ADMIN_UID_HERE` with your actual admin UID

### Step 3: Install dependencies

```bash
cd /Users/rjrenolo/fanshawe/level-3/info-3173/project/ecommerce-dashboard
npm install firebase
```

### Step 4: Run the script

```bash
node scripts/seed-data.js
```

## Result:

You'll see output like:
```
Starting to seed data...

Creating categories...
✓ Created category: Electronics
✓ Created category: Clothing
...

Creating products...
✓ Created product: Wireless Headphones
✓ Created product: Smart Watch
...

✨ Data seeding completed successfully!
```

## Notes:

- Images are placeholder images from picsum.photos
- All products are set to active by default
- Stock levels vary between 20-200 units
- Prices range from $19.99 to $299.99
- Each product has 1-2 images
- You can run this script multiple times (it will create duplicates)

## Customization:

You can edit the `categories` and `products` arrays in the script to:
- Add more categories
- Add more products
- Change prices, stock, descriptions
- Use different image URLs
- Add more product fields
