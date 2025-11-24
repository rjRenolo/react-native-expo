import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import dotenv from 'dotenv';
dotenv.config();

// Your Firebase config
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
const db = getFirestore(app);
const auth = getAuth(app);

// REPLACE THESE WITH YOUR ADMIN CREDENTIALS
const ADMIN_EMAIL = 'admin@ecommerce.com';
const ADMIN_PASSWORD = 'Admin123!@#'; // Change this after first login!clea

// Sample categories
const categories = [
  { name: 'Electronics', description: 'Electronic devices and accessories' },
  { name: 'Clothing', description: 'Fashion and apparel' },
  { name: 'Home & Kitchen', description: 'Home appliances and kitchen items' },
  { name: 'Books', description: 'Books and reading materials' },
  { name: 'Sports & Outdoors', description: 'Sports equipment and outdoor gear' },
  { name: 'Toys & Games', description: 'Toys and board games' },
];

// Sample products with placeholder images from picsum.photos
const products = [
  // Electronics
  {
    name: 'Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation',
    category: 'Electronics',
    price: 129.99,
    stock: 50,
    isActive: true,
    images: [
      'https://picsum.photos/seed/headphones1/800/800',
      'https://picsum.photos/seed/headphones2/800/800'
    ]
  },
  {
    name: 'Smart Watch',
    description: 'Fitness tracking smartwatch with heart rate monitor',
    category: 'Electronics',
    price: 299.99,
    stock: 30,
    isActive: true,
    images: [
      'https://picsum.photos/seed/watch1/800/800',
      'https://picsum.photos/seed/watch2/800/800'
    ]
  },
  {
    name: 'Laptop Stand',
    description: 'Ergonomic aluminum laptop stand',
    category: 'Electronics',
    price: 49.99,
    stock: 100,
    isActive: true,
    images: ['https://picsum.photos/seed/laptopstand/800/800']
  },
  // Clothing
  {
    name: 'Cotton T-Shirt',
    description: 'Comfortable 100% cotton t-shirt',
    category: 'Clothing',
    price: 24.99,
    stock: 200,
    isActive: true,
    images: [
      'https://picsum.photos/seed/tshirt1/800/800',
      'https://picsum.photos/seed/tshirt2/800/800'
    ]
  },
  {
    name: 'Denim Jeans',
    description: 'Classic blue denim jeans',
    category: 'Clothing',
    price: 79.99,
    stock: 80,
    isActive: true,
    images: [
      'https://picsum.photos/seed/jeans1/800/800',
      'https://picsum.photos/seed/jeans2/800/800'
    ]
  },
  {
    name: 'Winter Jacket',
    description: 'Warm winter jacket with hood',
    category: 'Clothing',
    price: 149.99,
    stock: 40,
    isActive: true,
    images: [
      'https://picsum.photos/seed/jacket1/800/800',
      'https://picsum.photos/seed/jacket2/800/800'
    ]
  },
  // Home & Kitchen
  {
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with timer',
    category: 'Home & Kitchen',
    price: 89.99,
    stock: 60,
    isActive: true,
    images: [
      'https://picsum.photos/seed/coffee1/800/800',
      'https://picsum.photos/seed/coffee2/800/800'
    ]
  },
  {
    name: 'Blender',
    description: 'High-speed blender for smoothies',
    category: 'Home & Kitchen',
    price: 69.99,
    stock: 45,
    isActive: true,
    images: ['https://picsum.photos/seed/blender/800/800']
  },
  {
    name: 'Cookware Set',
    description: 'Non-stick 10-piece cookware set',
    category: 'Home & Kitchen',
    price: 199.99,
    stock: 25,
    isActive: true,
    images: [
      'https://picsum.photos/seed/cookware1/800/800',
      'https://picsum.photos/seed/cookware2/800/800'
    ]
  },
  // Books
  {
    name: 'Programming Book',
    description: 'Learn JavaScript in 30 days',
    category: 'Books',
    price: 39.99,
    stock: 120,
    isActive: true,
    images: ['https://picsum.photos/seed/book1/800/800']
  },
  {
    name: 'Fiction Novel',
    description: 'Bestselling fiction novel',
    category: 'Books',
    price: 19.99,
    stock: 90,
    isActive: true,
    images: ['https://picsum.photos/seed/book2/800/800']
  },
  {
    name: 'Cookbook',
    description: 'Easy recipes for beginners',
    category: 'Books',
    price: 29.99,
    stock: 70,
    isActive: true,
    images: ['https://picsum.photos/seed/cookbook/800/800']
  },
  // Sports & Outdoors
  {
    name: 'Yoga Mat',
    description: 'Non-slip yoga mat with carrying strap',
    category: 'Sports & Outdoors',
    price: 34.99,
    stock: 85,
    isActive: true,
    images: [
      'https://picsum.photos/seed/yogamat1/800/800',
      'https://picsum.photos/seed/yogamat2/800/800'
    ]
  },
  {
    name: 'Dumbbells Set',
    description: 'Adjustable dumbbells 5-25 lbs',
    category: 'Sports & Outdoors',
    price: 149.99,
    stock: 35,
    isActive: true,
    images: ['https://picsum.photos/seed/dumbbells/800/800']
  },
  {
    name: 'Camping Tent',
    description: '4-person waterproof camping tent',
    category: 'Sports & Outdoors',
    price: 179.99,
    stock: 20,
    isActive: true,
    images: [
      'https://picsum.photos/seed/tent1/800/800',
      'https://picsum.photos/seed/tent2/800/800'
    ]
  },
  // Toys & Games
  {
    name: 'Board Game',
    description: 'Strategy board game for 2-4 players',
    category: 'Toys & Games',
    price: 44.99,
    stock: 55,
    isActive: true,
    images: ['https://picsum.photos/seed/boardgame/800/800']
  },
  {
    name: 'Building Blocks',
    description: '500-piece building blocks set',
    category: 'Toys & Games',
    price: 59.99,
    stock: 75,
    isActive: true,
    images: [
      'https://picsum.photos/seed/blocks1/800/800',
      'https://picsum.photos/seed/blocks2/800/800'
    ]
  },
  {
    name: 'Puzzle Set',
    description: '1000-piece jigsaw puzzle',
    category: 'Toys & Games',
    price: 24.99,
    stock: 100,
    isActive: true,
    images: ['https://picsum.photos/seed/puzzle/800/800']
  },
];

async function seedData() {
  try {
    console.log('Starting to seed data...\n');

    // Authenticate as admin first
    console.log('Authenticating...');
    const userCredential = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
    const adminUid = userCredential.user.uid;
    console.log(`✓ Authenticated as: ${ADMIN_EMAIL}\n`);

    // Create categories first and store their IDs
    console.log('Creating categories...');
    const categoryMap = {};
    
    for (const cat of categories) {
      const docRef = await addDoc(collection(db, 'categories'), {
        ...cat,
        createdAt: serverTimestamp()
      });
      categoryMap[cat.name] = docRef.id;
      console.log(`✓ Created category: ${cat.name}`);
    }

    console.log('\nCreating products...');
    
    for (const product of products) {
      await addDoc(collection(db, 'products'), {
        ...product,
        category: categoryMap[product.category], // Use category ID instead of name
        rating: 0,
        reviewCount: 0,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`✓ Created product: ${product.name}`);
    }

    console.log('\n✨ Data seeding completed successfully!');
    console.log(`\nCreated:`);
    console.log(`- ${categories.length} categories`);
    console.log(`- ${products.length} products`);
    console.log('\nNote: Images are from picsum.photos (placeholder images)');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedData();
