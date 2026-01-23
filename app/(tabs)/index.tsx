import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert, RefreshControl, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Product } from '../../lib/types';
import { MotiView } from 'moti';
import InfinityLoader from '@/components/InfinityLoader';

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(name), product_images(image_url, position)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProducts();
  }, []);

  const deleteProduct = async (id: string) => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // First check if product has any orders
              const { data: orderItems, error: checkError } = await supabase
                .from('order_items')
                .select('id')
                .eq('product_id', id)
                .limit(1);

              if (checkError) throw checkError;

              if (orderItems && orderItems.length > 0) {
                Alert.alert(
                  'Cannot Delete',
                  'This product has existing orders and cannot be deleted. You can mark it as out of stock instead.',
                  [
                    { text: 'OK', style: 'default' },
                    {
                      text: 'Mark Out of Stock',
                      onPress: () => toggleStock(id, 'in_stock')
                    }
                  ]
                );
                return;
              }

              // If no orders, proceed with deletion
              const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);

              if (error) throw error;

              Alert.alert('Success', 'Product deleted successfully');
              fetchProducts();
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };


  const toggleStock = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'in_stock' ? 'out_of_stock' : 'in_stock';
      const { error } = await supabase
        .from('products')
        .update({ stock_status: newStatus })
        .eq('id', id);

      if (error) throw error;
      fetchProducts();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const mainImage = item.product_images && item.product_images.length > 0
      ? item.product_images[0].image_url
      : item.image_url;

    const imageCount = item.product_images?.length || (item.image_url ? 1 : 0);

    return (

      <>
        <MotiView
          from={{ opacity: 0, translateY: 50 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 400 }}
        >
          <View style={styles.productCard}>
            {/* Product Image */}
            <View style={styles.imageContainer}>
              {mainImage ? (
                <>
                  <Image source={{ uri: mainImage }} style={styles.productImage} />
                  {imageCount > 1 && (
                    <BlurView intensity={80} tint="dark" style={styles.imageCountBadge}>
                      <Feather name="image" size={12} color="#fff" />
                      <Text style={styles.imageCountText}>{imageCount}</Text>
                    </BlurView>
                  )}
                </>
              ) : (
                <View style={[styles.productImage, styles.noImage]}>
                  <Feather name="package" size={48} color="#D8A1A5" />
                  <Text style={styles.noImageText}>No Image</Text>
                </View>
              )}
            </View>



            {/* Product Info */}
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.productCategory}>
                {item.categories?.name || 'Uncategorized'}
              </Text>

              {/* Price and Badges Row */}
              <View style={styles.priceRow}>
                <Text style={styles.productPrice}>₹{item.price}</Text>
                <View style={styles.badges}>
                  <View style={[
                    styles.stockBadge,
                    item.stock_status === 'in_stock' ? styles.inStockBadge : styles.outOfStockBadge
                  ]}>
                    <Feather
                      name={item.stock_status === 'in_stock' ? 'check-circle' : 'x-circle'}
                      size={12}
                      color={item.stock_status === 'in_stock' ? '#10B981' : '#EF4444'}
                    />
                    <Text style={[
                      styles.stockText,
                      item.stock_status === 'in_stock' ? styles.inStock : styles.outOfStock
                    ]}>
                      {item.stock_status === 'in_stock' ? 'In Stock' : 'Out of Stock'}
                    </Text>
                  </View>
                  {item.is_featured && (
                    <View style={styles.featuredBadge}>
                      <Feather name="star" size={12} color="#F59E0B" />
                    </View>
                  )}
                </View>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => router.push({ pathname: '/edit-product', params: { id: item.id } })}
              >

                <Feather name="edit-2" size={16} color="#fff" />
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.stockButton]}
                onPress={() => toggleStock(item.id, item.stock_status)}
              >
                <Feather name="refresh-cw" size={16} color="#fff" />
                <Text style={styles.actionButtonText}>
                  {item.stock_status === 'in_stock' ? 'Out' : 'In'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => deleteProduct(item.id)}
              >
                <Feather name="trash-2" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </MotiView>
      </>
    );
  };

  if (loading) {
    return (
      <LinearGradient
        colors={["#FFFFFF", "#FCE7F3", "#FDE2E4"]}
        style={styles.centered}
      >
        <StatusBar barStyle="dark-content" />

        <InfinityLoader />

        <Text style={styles.loadingText}>Loading orders...</Text>
      </LinearGradient>

    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Gradient Background */}
      <LinearGradient
        colors={['#FFFFFF', '#FCE7F3', '#FDE2E4']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header with Add Button */}
      <BlurView intensity={80} tint="light" style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Products</Text>
            <Text style={styles.headerSubtitle}>{products.length} items</Text>
          </View>

          {/* Add Product Button */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/add-product')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#D8A1A5', '#E8B4B8']}
              style={styles.addButtonGradient}
            >
              <Feather name="plus" size={20} color="#fff" />
              <Text style={styles.addButtonText}>Add</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </BlurView>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#D8A1A5']}
            tintColor="#D8A1A5"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Feather name="package" size={64} color="#D8A1A5" />
            </View>
            <Text style={styles.emptyText}>No products yet</Text>
            <Text style={styles.emptySubtext}>Tap the "Add" button above to create your first product</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#D8A1A5',
    marginTop: 16,
    fontWeight: '600',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 161, 165, 0.1)',
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#000',
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  addButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  productCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#F5F5F5',
  },
  noImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF5F7',
  },
  noImageText: {
    color: '#D8A1A5',
    fontSize: 14,
    marginTop: 8,
    fontWeight: '500',
  },
  imageCountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageCountText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
    color: '#000',
    letterSpacing: -0.5,
  },
  productCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 24,
    fontWeight: '900',
    color: '#D8A1A5',
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  inStockBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  outOfStockBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '700',
  },
  inStock: {
    color: '#10B981',
  },
  outOfStock: {
    color: '#EF4444',
  },
  featuredBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    padding: 16,
    paddingTop: 0,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: '#D8A1A5',
  },
  stockButton: {
    backgroundColor: '#93C5FD',
  },
  deleteButton: {
    backgroundColor: '#FCA5A5',
    flex: 0.5,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(216, 161, 165, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
    paddingHorizontal: 40,
  },
});
