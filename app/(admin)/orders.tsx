// app/(admin)/orders.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, StatusBar, ActivityIndicator, RefreshControl, LayoutAnimation } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as OrderService from '../../services/orderService';
import { Order, OrderStatus, PaymentStatus } from '../../services/orderService';

const filters: { key: OrderStatus | 'all', label: string }[] = [
  { key: 'all', label: 'الكل' }, { key: 'new', label: 'جديد' }, { key: 'preparing', label: 'قيد التجهيز' },
  { key: 'delivering', label: 'قيد التوصيل' }, { key: 'delivered', label: 'مكتمل' }, { key: 'cancelled', label: 'ملغي' },
];

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<OrderStatus | 'all'>('all');
  const insets = useSafeAreaInsets();

  const loadOrders = async () => {
    try { const data = await OrderService.getOrders(); setOrders(data); } 
    catch (error) {} finally { setIsFetching(false); setRefreshing(false); }
  };

  useEffect(() => { loadOrders(); }, []);
  const onRefresh = useCallback(() => { setRefreshing(true); loadOrders(); }, []);

  const handleStatusChange = async (id: number, newStatus: OrderStatus) => {
    await OrderService.updateOrderStatus(id, newStatus);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    loadOrders();
  };

  const handlePaymentToggle = async (id: number, currentPayment: PaymentStatus) => {
    const newPayment = currentPayment === 'paid' ? 'unpaid' : 'paid';
    await OrderService.updatePaymentStatus(id, newPayment);
    loadOrders();
  };

  const handleMarkAsDelivered = (id: number, paymentMethod: string, currentPayment: PaymentStatus) => {
    if (paymentMethod === 'cash' && currentPayment === 'unpaid') {
      Alert.alert('تأكيد التوصيل والدفع', 'الطلب دفع كاش، هل تم تحصيل المبلغ؟', [
        { text: 'لا، لم يتم الدفع', onPress: async () => { await OrderService.updatePaymentStatus(id, 'unpaid'); await handleStatusChange(id, 'delivered'); }},
        { text: 'نعم، تم الدفع', onPress: async () => { await OrderService.updatePaymentStatus(id, 'paid'); await handleStatusChange(id, 'delivered'); }},
      ]);
    } else {
      handleStatusChange(id, 'delivered');
    }
  };

  const handleCancelOrder = (id: number, customerName: string) => {
    Alert.alert('إلغاء الطلب', `هل أنت متأكد من إلغاء الطلب لـ ${customerName}؟`, [
      { text: 'تراجع', style: 'cancel' }, { text: 'تأكيد الإلغاء', style: 'destructive', onPress: () => handleStatusChange(id, 'cancelled') },
    ]);
  };

  const filteredOrders = activeFilter === 'all' ? orders : orders.filter(order => order.status === activeFilter);

  const getStatusColor = (status: OrderStatus) => {
    switch (status) { case 'new': return { bg: '#FEF3C7', text: '#D97706' }; case 'preparing': return { bg: '#E0E7FF', text: '#4F46E5' }; case 'delivering': return { bg: '#F3E8FF', text: '#7C3AED' }; case 'delivered': return { bg: '#D1FAE5', text: '#15803D' }; case 'cancelled': return { bg: '#FEE2E2', text: '#B91C1C' }; default: return { bg: '#F3F4F6', text: '#6B7280' }; }
  };
  const getStatusLabel = (status: OrderStatus) => {
    switch (status) { case 'new': return 'جديد'; case 'preparing': return 'قيد التجهيز'; case 'delivering': return 'قيد التوصيل'; case 'delivered': return 'مكتمل'; case 'cancelled': return 'ملغي'; }
  };

  const renderOrderCard = ({ item }: { item: Order }) => {
    const statusColor = getStatusColor(item.status);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.orderNumber}>{item.orderNumber}</Text>
            <Text style={styles.orderTime}>{item.createdAt}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{getStatusLabel(item.status)}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={14} color="#6B7280" />
            <Text style={styles.detailText}>{item.customerName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={14} color="#6B7280" />
            <Text style={styles.detailText}>{item.customerPhone}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.financialRow}>
            <Text style={styles.totalAmount}>{item.totalAmount.toFixed(2)} ر.س</Text>
            <View style={styles.paymentInfo}>
              <Ionicons name={item.paymentMethod === 'card' ? 'card-outline' : 'cash-outline'} size={14} color="#4B5563" />
              <Text style={styles.paymentMethodText}>{item.paymentMethod === 'card' ? 'بطاقة' : 'كاش'}</Text>
              <TouchableOpacity onPress={() => handlePaymentToggle(item.id, item.paymentStatus)} style={[styles.paymentBadge, { backgroundColor: item.paymentStatus === 'paid' ? '#D1FAE5' : '#FEE2E2' }]}>
                <Text style={[styles.paymentStatusText, { color: item.paymentStatus === 'paid' ? '#15803D' : '#B91C1C' }]}>{item.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {item.status !== 'delivered' && item.status !== 'cancelled' && (
          <View style={styles.cardActions}>
            {item.status === 'new' && (
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#4F46E5' }]} onPress={() => handleStatusChange(item.id, 'preparing')}>
                <Text style={styles.actionBtnText}>بدء التجهيز</Text>
              </TouchableOpacity>
            )}
            {item.status === 'preparing' && (
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#7C3AED' }]} onPress={() => handleStatusChange(item.id, 'delivering')}>
                <Text style={styles.actionBtnText}>بدء التوصيل</Text>
              </TouchableOpacity>
            )}
            {item.status === 'delivering' && (
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#15803D' }]} onPress={() => handleMarkAsDelivered(item.id, item.paymentMethod, item.paymentStatus)}>
                <Text style={styles.actionBtnText}>تم التوصيل</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#EF4444' }]} onPress={() => handleCancelOrder(item.id, item.customerName)}>
              <Text style={styles.actionBtnText}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (isFetching) return <View style={styles.centered}><ActivityIndicator size="large" color="#FF5722" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF5722" />
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>إدارة الطلبات</Text>
        </View>
        <View style={styles.filterContainer}>
          <FlatList data={filters} keyExtractor={(item) => item.key} renderItem={({ item }) => (
            <TouchableOpacity style={[styles.filterChip, activeFilter === item.key && styles.activeFilterChip]} onPress={() => setActiveFilter(item.key)}>
              <Text style={[styles.filterText, activeFilter === item.key && styles.activeFilterText]}>{item.label}</Text>
            </TouchableOpacity>
          )} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList} />
        </View>
      </View>

      <FlatList data={filteredOrders} keyExtractor={(item) => item.id.toString()} renderItem={renderOrderCard}
        contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF5722']} />}
        ListEmptyComponent={<View style={styles.centered}><Ionicons name="clipboard-outline" size={50} color="#D1D5DB" /><Text style={{ color: '#9CA3AF', marginTop: 10 }}>لا توجد طلبات</Text></View>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  headerWrapper: { backgroundColor: '#FF5722', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingBottom: 15, elevation: 4 },
  headerContent: { paddingHorizontal: 20, marginBottom: 10 }, headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  filterContainer: { marginTop: 5 }, filterList: { paddingHorizontal: 20 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', marginRight: 8 },
  activeFilterChip: { backgroundColor: '#FFFFFF' }, filterText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' }, activeFilterText: { color: '#FF5722' },
  listContainer: { padding: 16, paddingBottom: 30 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  headerLeft: { flexDirection: 'row', alignItems: 'center' }, orderNumber: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginLeft: 8 }, orderTime: { fontSize: 13, color: '#9CA3AF' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }, statusText: { fontSize: 12, fontWeight: 'bold' },
  cardBody: { marginBottom: 12 }, detailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 }, detailText: { fontSize: 14, color: '#4B5563', marginLeft: 8, flex: 1 },
  cardFooter: { borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  financialRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalAmount: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  paymentInfo: { flexDirection: 'row', alignItems: 'center' }, paymentMethodText: { fontSize: 12, color: '#4B5563', marginLeft: 4, marginRight: 8 }, paymentBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 }, paymentStatusText: { fontSize: 11, fontWeight: 'bold' },
  cardActions: { flexDirection: 'row', marginTop: 15, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6', justifyContent: 'flex-end' },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginLeft: 8 }, actionBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
});