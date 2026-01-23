import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Order } from '../../lib/types';
import InfinityLoader from '@/components/InfinityLoader';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'completed'>('all');

  const fetchOrders = async () => {
    try {
      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items(
            id,
            quantity,
            price_at_purchase,
            products(name, image_url)
          )
        `)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrders();
  }, [filter]);

  const updateOrderStatus = async (orderId: string, status: 'accepted' | 'rejected' | 'completed') => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;
      fetchOrders();
      Alert.alert('Success', `Order ${status} successfully!`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'accepted': return '#10B981';
      case 'rejected': return '#EF4444';
      case 'completed': return '#D8A1A5';
      default: return '#999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'clock';
      case 'accepted': return 'check-circle';
      case 'rejected': return 'x-circle';
      case 'completed': return 'check';
      default: return 'circle';
    }
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const itemCount = item.order_items?.length || 0;
    
    return (
      <View style={styles.orderCard}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderHeaderLeft}>
            <Text style={styles.orderId}>#{item.id.slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.orderDate}>
              {new Date(item.created_at).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
            <Feather name={getStatusIcon(item.status) as any} size={14} color={getStatusColor(item.status)} />
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Customer Info */}
        <View style={styles.customerInfo}>
          <View style={styles.infoRow}>
            <Feather name="user" size={16} color="#666" />
            <Text style={styles.customerName}>{item.customer_name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Feather name="phone" size={16} color="#666" />
            <Text style={styles.customerPhone}>{item.customer_phone}</Text>
          </View>
          {item.customer_email && (
            <View style={styles.infoRow}>
              <Feather name="mail" size={16} color="#666" />
              <Text style={styles.customerEmail}>{item.customer_email}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Feather name="map-pin" size={16} color="#666" />
            <Text style={styles.customerAddress}>{item.delivery_address}</Text>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.orderItems}>
          <View style={styles.itemsHeader}>
            <Feather name="shopping-bag" size={16} color="#333" />
            <Text style={styles.itemsLabel}>Items ({itemCount})</Text>
          </View>
          {item.order_items?.map((orderItem) => (
            <View key={orderItem.id} style={styles.orderItem}>
              <View style={styles.itemLeft}>
                <View style={styles.itemDot} />
                <Text style={styles.itemName}>
                  {orderItem.products?.name || 'Product'}
                </Text>
                <View style={styles.quantityBadge}>
                  <Text style={styles.quantityText}>×{orderItem.quantity}</Text>
                </View>
              </View>
              <Text style={styles.itemPrice}>₹{orderItem.price_at_purchase}</Text>
            </View>
          ))}
        </View>

        {/* Total Section */}
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>₹{item.total_amount}</Text>
        </View>

        {/* Notes */}
        {item.notes && (
          <BlurView intensity={40} tint="light" style={styles.notesSection}>
            <View style={styles.notesHeader}>
              <Feather name="message-circle" size={14} color="#D8A1A5" />
              <Text style={styles.notesLabel}>Customer Note</Text>
            </View>
            <Text style={styles.notesText}>{item.notes}</Text>
          </BlurView>
        )}

        {/* Actions */}
        {item.status === 'pending' && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => updateOrderStatus(item.id, 'accepted')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.actionGradient}
              >
                <Feather name="check" size={18} color="#fff" />
                <Text style={styles.actionButtonText}>Accept</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => updateOrderStatus(item.id, 'rejected')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#EF4444', '#DC2626']}
                style={styles.actionGradient}
              >
                <Feather name="x" size={18} color="#fff" />
                <Text style={styles.actionButtonText}>Reject</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {item.status === 'accepted' && (
          <TouchableOpacity
            style={styles.actionButtonFull}
            onPress={() => updateOrderStatus(item.id, 'completed')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#D8A1A5', '#E8B4B8']}
              style={styles.actionGradient}
            >
              <Feather name="check-circle" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Mark as Completed</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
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

      {/* Header */}
      <BlurView intensity={80} tint="light" style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
        <Text style={styles.headerSubtitle}>{orders.length} total</Text>
      </BlurView>

      {/* Filter Tabs */}
      <BlurView intensity={60} tint="light" style={styles.filterContainer}>
        {['all', 'pending', 'accepted', 'complete'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f as any)}
            activeOpacity={0.7}
          >
            {filter === f && (
              <LinearGradient
                colors={['#D8A1A5', '#E8B4B8']}
                style={StyleSheet.absoluteFill}
              />
            )}
            <Text style={[styles.filterButtonText, filter === f && styles.filterButtonTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </BlurView>

      {/* Orders List */}
      <FlatList
        data={orders}
        renderItem={renderOrder}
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
              <Feather name="shopping-bag" size={64} color="#D8A1A5" />
            </View>
            <Text style={styles.emptyText}>No orders found</Text>
            <Text style={styles.emptySubtext}>
              {filter === 'all' 
                ? 'Orders will appear here when customers place them'
                : `No ${filter} orders at the moment`}
            </Text>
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
  filterContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 161, 165, 0.1)',
    overflow: 'hidden',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
  },
  filterButtonActive: {
    borderColor: 'transparent',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 161, 165, 0.1)',
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderId: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  orderDate: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  customerInfo: {
    gap: 10,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    flex: 1,
  },
  customerPhone: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  customerEmail: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  customerAddress: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    flex: 1,
    fontWeight: '500',
  },
  orderItems: {
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 161, 165, 0.1)',
  },
  itemsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  itemsLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  itemDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D8A1A5',
  },
  itemName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  quantityBadge: {
    backgroundColor: 'rgba(216, 161, 165, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  quantityText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D8A1A5',
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: '#D8A1A5',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: 'rgba(216, 161, 165, 0.2)',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '900',
    color: '#D8A1A5',
  },
  notesSection: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
    overflow: 'hidden',
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  notesLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D8A1A5',
  },
  notesText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionButtonFull: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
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
    paddingHorizontal: 40,
    fontWeight: '500',
  },
});
