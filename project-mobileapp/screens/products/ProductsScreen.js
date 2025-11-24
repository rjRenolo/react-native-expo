import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductService from '../../services/ProductService';
import { Colors, Fonts, Spacing, BorderRadius } from '../../constants/theme';

export default function ProductsScreen({ navigation }) {
  const [allProducts, setAllProducts] = useState([]); // Store all products
  const [products, setProducts] = useState([]); // Filtered/sorted products
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null); // Changed to null instead of empty string
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('card'); // 'card' or 'list'

  useEffect(() => {
    // Set header with wishlist button
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('Wishlist')}
          style={{ marginRight: 15 }}
        >
          <Ionicons name="heart-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    loadCategories();
    loadAllProducts();
  }, []);

  // Apply filters and sorting whenever they change
  useEffect(() => {
    if (allProducts.length > 0) {
      applyFiltersAndSort();
    }
  }, [allProducts, selectedCategory, sortBy, sortOrder, searchTerm]);

  const loadCategories = async () => {
    try {
      const cats = await ProductService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadAllProducts = async () => {
    try {
      setLoading(true);
      // Fetch all active products at once
      const result = await ProductService.getProducts({
        pageSize: 100, // Fetch a large number
        category: null,
        searchTerm: null,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        lastDoc: null
      });
      
      setAllProducts(result.products);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...allProducts];

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        product.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle different data types
      if (sortBy === 'createdAt') {
        aValue = a.createdAt?.getTime() || 0;
        bValue = b.createdAt?.getTime() || 0;
      } else if (sortBy === 'name') {
        aValue = aValue?.toLowerCase() || '';
        bValue = bValue?.toLowerCase() || '';
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setProducts(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadAllProducts().then(() => setRefreshing(false));
  };

  const renderProduct = ({ item }) => {
    if (viewMode === 'list') {
      return (
        <TouchableOpacity
          style={styles.listItem}
          onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}
        >
          <Image
            source={{ uri: item.images[0] || 'https://via.placeholder.com/150' }}
            style={styles.listImage}
            resizeMode="cover"
          />
          <View style={styles.listInfo}>
            <Text style={styles.listName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.listCategory}>{item.category}</Text>
            <View style={styles.listPriceRow}>
              <Text style={styles.listPrice}>${item.price.toFixed(2)}</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={14} color={Colors.warning} />
                <Text style={styles.listRating}>{item.rating.toFixed(1)}</Text>
              </View>
            </View>
          </View>
          {item.stock > 0 ? (
            <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
          ) : (
            <Ionicons name="close-circle" size={24} color={Colors.danger} />
          )}
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}
      >
        <Image
          source={{ uri: item.images[0] || 'https://via.placeholder.com/150' }}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.productCategory} numberOfLines={1}>{item.category}</Text>
          <View style={styles.priceRatingRow}>
            <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color={Colors.warning} />
              <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
            </View>
          </View>
          {item.stock > 0 ? (
            <View style={styles.stockBadge}>
              <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
              <Text style={styles.inStock}>{item.stock}</Text>
            </View>
          ) : (
            <View style={styles.stockBadge}>
              <Ionicons name="close-circle" size={12} color={Colors.danger} />
              <Text style={styles.outOfStock}>Out</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    return null;
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={Colors.gray500} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.viewToggle} onPress={() => setViewMode(viewMode === 'card' ? 'list' : 'card')}>
          <Ionicons name={viewMode === 'card' ? 'list' : 'grid'} size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Category Pills */}
      <View style={styles.categoryScroll}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          <TouchableOpacity
            style={[styles.categoryPill, selectedCategory === null && styles.categoryPillActive]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.categoryPillText, selectedCategory === null && styles.categoryPillTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryPill, selectedCategory === cat.name && styles.categoryPillActive]}
              onPress={() => setSelectedCategory(cat.name)}
            >
              <Text style={[styles.categoryPillText, selectedCategory === cat.name && styles.categoryPillTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Sort Options */}
      <View style={styles.sortHeader}>
        <View style={styles.sortLeft}>
          <Text style={styles.sortLabel}>Sort:</Text>
          <TouchableOpacity
            style={[styles.sortToggle, sortBy === 'createdAt' && styles.sortToggleActive]}
            onPress={() => {
              setSortBy('createdAt');
              setSortOrder('desc');
            }}
          >
            <Ionicons 
              name="time-outline" 
              size={16} 
              color={sortBy === 'createdAt' ? Colors.white : Colors.gray700} 
            />
            <Text style={[styles.sortToggleText, sortBy === 'createdAt' && styles.sortToggleTextActive]}>
              Newest
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortToggle, sortBy === 'rating' && styles.sortToggleActive]}
            onPress={() => {
              setSortBy('rating');
              setSortOrder('desc');
            }}
          >
            <Ionicons 
              name="star" 
              size={16} 
              color={sortBy === 'rating' ? Colors.white : Colors.gray700} 
            />
            <Text style={[styles.sortToggleText, sortBy === 'rating' && styles.sortToggleTextActive]}>
              Top Rated
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortToggle, sortBy === 'name' && styles.sortToggleActive]}
            onPress={() => {
              setSortBy('name');
              setSortOrder('asc');
            }}
          >
            <Ionicons 
              name="text-outline" 
              size={16} 
              color={sortBy === 'name' ? Colors.white : Colors.gray700} 
            />
            <Text style={[styles.sortToggleText, sortBy === 'name' && styles.sortToggleTextActive]}>
              A-Z
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sortRight}>
          <Text style={styles.sortLabel}>Price:</Text>
          <TouchableOpacity
            style={styles.priceToggle}
            onPress={() => {
              if (sortBy === 'price') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('price');
                setSortOrder('asc');
              }
            }}
          >
            <Text style={[styles.priceToggleText, sortBy === 'price' && styles.priceToggleTextActive]}>
              $
            </Text>
            <View style={styles.priceArrows}>
              <Ionicons 
                name="chevron-up" 
                size={14} 
                color={sortBy === 'price' && sortOrder === 'asc' ? Colors.primary : Colors.gray400} 
              />
              <Ionicons 
                name="chevron-down" 
                size={14} 
                color={sortBy === 'price' && sortOrder === 'desc' ? Colors.primary : Colors.gray400} 
                style={{ marginTop: -6 }}
              />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Product List */}
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'card' ? 2 : 1}
        key={viewMode}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderWidth: 1,
    borderColor: Colors.gray300,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.gray50,
    paddingHorizontal: Spacing.md,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: Fonts.md,
    color: Colors.gray900,
  },
  viewToggle: {
    marginLeft: Spacing.md,
    padding: Spacing.sm,
  },
  categoryScroll: {
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
  },
  categoryPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
    marginRight: Spacing.sm,
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
  },
  categoryPillText: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.gray700,
  },
  categoryPillTextActive: {
    color: Colors.white,
  },
  sortScroll: {
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
    marginBottom: 2,
  },
  sortContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.gray100,
    marginRight: Spacing.sm,
    gap: 4,
  },
  sortChipActive: {
    backgroundColor: Colors.primary,
  },
  sortChipText: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.gray700,
  },
  sortChipTextActive: {
    color: Colors.white,
  },
  sortHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  sortLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sortRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sortLabel: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.gray600,
  },
  sortToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray100,
    gap: 4,
  },
  sortToggleActive: {
    backgroundColor: Colors.primary,
  },
  sortToggleText: {
    fontSize: Fonts.xs,
    fontWeight: '600',
    color: Colors.gray700,
  },
  sortToggleTextActive: {
    color: Colors.white,
  },
  priceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray100,
    gap: 4,
  },
  priceToggleText: {
    fontSize: Fonts.md,
    fontWeight: 'bold',
    color: Colors.gray700,
  },
  priceToggleTextActive: {
    color: Colors.primary,
  },
  priceArrows: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  listContent: {
    padding: Spacing.sm,
  },
  productCard: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    margin: Spacing.sm,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: 160,
  },
  productInfo: {
    padding: Spacing.sm,
  },
  productName: {
    fontSize: Fonts.sm,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 2,
    height: 36,
  },
  productCategory: {
    fontSize: Fonts.xs,
    color: Colors.gray500,
    marginBottom: Spacing.xs,
  },
  priceRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  productPrice: {
    fontSize: Fonts.md,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: Fonts.xs,
    color: Colors.gray700,
    marginLeft: 2,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItem: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginHorizontal: Spacing.sm,
    marginVertical: 4,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  listImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
  },
  listInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  listName: {
    fontSize: Fonts.md,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 2,
  },
  listCategory: {
    fontSize: Fonts.xs,
    color: Colors.gray500,
    marginBottom: 4,
  },
  listPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listPrice: {
    fontSize: Fonts.lg,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  listRating: {
    fontSize: Fonts.sm,
    color: Colors.gray700,
    marginLeft: 2,
  },
  inStock: {
    fontSize: Fonts.xs,
    color: Colors.success,
    marginLeft: 2,
    fontWeight: '600',
  },
  outOfStock: {
    fontSize: Fonts.xs,
    color: Colors.danger,
    marginLeft: 2,
    fontWeight: '600',
  },
  loadingMore: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: Fonts.md,
    color: Colors.gray500,
  },
});
