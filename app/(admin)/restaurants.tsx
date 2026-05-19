// app/(admin)/restaurants.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, Alert, StyleSheet,
  Modal, TextInput, KeyboardAvoidingView, Platform, 
  ScrollView, ActivityIndicator, RefreshControl, Image, Switch, Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // لمعرفة ارتفاع شريط الحالة
import * as RestaurantService from '../../services/restaurantService';
import { Restaurant } from '../../services/restaurantService';

interface FormData {
  name: string;
  category: string;
  rating: string;
  image: string;
  status: 'active' | 'inactive';
}

export default function RestaurantsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets(); // ارتفاع شريط الحالة
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isFetching, setIsFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<FormData>({ 
    name: '', category: '', rating: '', image: '', status: 'active' 
  });

  const loadRestaurants = async () => {
    try {
      const data = await RestaurantService.getRestaurants();
      setRestaurants(data);
    } catch (error) {
      Alert.alert('خطأ', 'فشل في تحميل بيانات المطاعم');
    } finally {
      setIsFetching(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadRestaurants(); }, []);

  useEffect(() => {
    if (searchQuery === '') setFilteredRestaurants(restaurants);
    else setFilteredRestaurants(restaurants.filter(res => res.name.includes(searchQuery)));
  }, [searchQuery, restaurants]);

  const onRefresh = useCallback(() => { setRefreshing(true); loadRestaurants(); }, []);

  const handleAdd = () => {
    setIsEditing(false); setCurrentId(null);
    setFormData({ name: '', category: '', rating: '', image: '', status: 'active' });
    setIsModalVisible(true);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setIsEditing(true); setCurrentId(restaurant.id);
    setFormData({ 
      name: restaurant.name, category: restaurant.category, 
      rating: restaurant.rating.toString(), image: restaurant.image, 
      status: restaurant.status 
    });
    setIsModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.category) {
      Alert.alert('خطأ', 'يرجى إدخال اسم المطعم والتصنيف'); return;
    }
    setIsLoading(true);
    try {
      const imageUrl = formData.image || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';
      if (isEditing && currentId) {
        await RestaurantService.updateRestaurant(currentId, {
          name: formData.name, category: formData.category,
          rating: parseFloat(formData.rating) || 4.0, image: imageUrl, status: formData.status
        });
      } else {
        await RestaurantService.addRestaurant({
          name: formData.name, category: formData.category,
          rating: parseFloat(formData.rating) || 4.0, status: formData.status, image: imageUrl
        });
      }
      setIsModalVisible(false); Keyboard.dismiss(); loadRestaurants();
    } catch (error) {
      Alert.alert('خطأ', 'فشل في حفظ البيانات');
    } finally { setIsLoading(false); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('تأكيد الحذف', 'هل أنت متأكد من حذف هذا المطعم؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: async () => { await RestaurantService.deleteRestaurant(id); loadRestaurants(); }},
    ]);
  };

  const toggleStatus = async (id: number) => { await RestaurantService.toggleRestaurantStatus(id); loadRestaurants(); };

  const renderRestaurantCard = ({ item }: { item: Restaurant }) => (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.8}
      onPress={() => router.push({ 
        pathname: '/(admin)/menu/[restaurantId]', 
        params: { restaurantId: item.id.toString(), restaurantName: item.name } 
      })}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      
      <View style={styles.cardContent}>
        <View style={styles.cardTopRow}>
          <View style={styles.titleContainer}>
            <Text style={styles.restaurantName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.restaurantCategory} numberOfLines={1}>{item.category}</Text>
          </View>
          <TouchableOpacity onPress={() => toggleStatus(item.id)} style={styles.statusDotContainer}>
            <View style={[styles.statusDot, { backgroundColor: item.status === 'active' ? '#10B981' : '#EF4444' }]} />
            <Text style={styles.statusText}>{item.status === 'active' ? 'نشط' : 'معطل'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardBottomRow}>
          <View style={styles.ratingBox}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item)}>
              <Ionicons name="pencil-outline" size={16} color="#4B5563" />
            </TouchableOpacity>
            <View style={styles.actionSeparator} />
            <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(item.id)}>
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isFetching) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* الهيدر المدمج والمنحني */}
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>المطاعم</Text>
          <Text style={styles.headerSubtitle}>{filteredRestaurants.length} مطعم مسجل</Text>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="ابحث عن مطعم..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
         
        </View>
      </View>

      {/* القائمة */}
      <FlatList
        data={filteredRestaurants}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRestaurantCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF5722']} />}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.centered}>
            <Ionicons name="restaurant-outline" size={50} color="#D1D5DB" />
            <Text style={{ color: '#9CA3AF', marginTop: 10 }}>لا توجد مطاعم</Text>
          </View>
        }
      />

      {/* زر الإضافة العائم */}
      <TouchableOpacity style={styles.fab} onPress={handleAdd} activeOpacity={0.8}>
        <Ionicons name="add-outline" size={24} color="#FFFFFF" />
        <Text style={styles.fabText}>إضافة مطعم</Text>
      </TouchableOpacity>

      {/* النافذة المنبثقة للإضافة والتعديل */}
      <Modal animationType="slide" transparent={true} visible={isModalVisible} onRequestClose={() => setIsModalVisible(false)}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              
              <View style={styles.modalHandle} />

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{isEditing ? 'تعديل المطعم' : 'مطعم جديد'}</Text>
                <TouchableOpacity onPress={() => setIsModalVisible(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>اسم المطعم *</Text>
                  <TextInput style={styles.textInput} placeholder="مثال: مطعم البيت" value={formData.name} onChangeText={(t) => setFormData(p => ({...p, name: t}))} />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>التصنيف *</Text>
                  <TextInput style={styles.textInput} placeholder="مثال: وجبات سريعة" value={formData.category} onChangeText={(t) => setFormData(p => ({...p, category: t}))} />
                </View>

                <View style={styles.rowInput}>
                  <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                    <Text style={styles.inputLabel}>التقييم</Text>
                    <TextInput style={styles.textInput} placeholder="4.5" value={formData.rating} onChangeText={(t) => setFormData(p => ({...p, rating: t}))} keyboardType="decimal-pad" />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>الحالة</Text>
                    <View style={styles.switchRow}>
                      <Text style={{ color: formData.status === 'active' ? '#10B981' : '#EF4444', fontWeight: '600' }}>
                        {formData.status === 'active' ? 'نشط' : 'معطل'}
                      </Text>
                      <Switch
                        trackColor={{ false: "#E5E7EB", true: "#FF5722" }}
                        thumbColor="#FFFFFF"
                        onValueChange={(v) => setFormData(p => ({...p, status: v ? 'active' : 'inactive'}))}
                        value={formData.status === 'active'}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>رابط الصورة</Text>
                  <TextInput style={styles.textInput} placeholder="https://..." value={formData.image} onChangeText={(t) => setFormData(p => ({...p, image: t}))} keyboardType="url" />
                </View>

              </ScrollView>

              <TouchableOpacity style={[styles.saveBtn, isLoading && styles.disabledBtn]} onPress={handleSave} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveBtnText}>{isEditing ? 'حفظ التعديلات' : 'إضافة المطعم'}</Text>}
              </TouchableOpacity>

            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  
  // ====== الهيدر الجديد ======
  headerWrapper: { 
    backgroundColor: '#FF5722', // لون التطبيق الأساسي
    borderBottomLeftRadius: 24, // الحواف المنحنية السفلية
    borderBottomRightRadius: 24,
    paddingBottom: 20,
    elevation: 4, // ظل خفيف للعمق
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4,
  },
  headerContent: { 
    paddingHorizontal: 20, 
    marginBottom: 15, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' }, // نص أبيض
  headerSubtitle: { fontSize: 14, color: 'rgba(255, 255, 255, 0.8)', fontWeight: '500', marginTop: 2 },
  
  searchRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20 
  },
  searchBox: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFFFFF', // مربع البحث أبيض ليبرز فوق البرتقالي
    borderRadius: 12, 
    paddingHorizontal: 12, 
    height: 48,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: '#1F2937' },
  filterBtn: { 
    marginLeft: 10, 
    width: 48, 
    height: 48, 
    backgroundColor: '#FFFFFF', // الزر أبيض ليبرز
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  // ==========================

  listContent: { padding: 20, paddingBottom: 100 },
  
  // Card Design
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 16, 
    marginBottom: 16, 
    flexDirection: 'row', 
    overflow: 'hidden',
    height: 120,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 4,
  },
  cardImage: { width: 120, height: '100%', resizeMode: 'cover' },
  cardContent: { flex: 1, padding: 12, justifyContent: 'space-between' },
  
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleContainer: { flex: 1, marginRight: 8 },
  restaurantName: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 2 },
  restaurantCategory: { fontSize: 13, color: '#6B7280' },
  
  statusDotContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  statusText: { fontSize: 12, fontWeight: '600', color: '#4B5563' },

  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBEB', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  ratingText: { fontSize: 13, color: '#D97706', fontWeight: 'bold', marginLeft: 4 },
  
  actionsContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 8, padding: 2 },
  actionButton: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  actionSeparator: { width: 1, height: 16, backgroundColor: '#E5E7EB' },

  // FAB
  fab: { 
    position: 'absolute', bottom: 25, left: 20, right: 20, height: 56, borderRadius: 28, 
    backgroundColor: '#FF5722', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', 
    shadowColor: '#FF5722', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 10 
  },
  fabText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '90%' },
  modalHandle: { width: 40, height: 4, backgroundColor: '#E5E7EB', borderRadius: 2, alignSelf: 'center', marginBottom: 15 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  closeBtn: { width: 36, height: 36, backgroundColor: '#F3F4F6', borderRadius: 18, justifyContent: 'center', alignItems: 'center' },

  // Form Inputs
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  textInput: { 
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, 
    height: 48, paddingHorizontal: 12, color: '#1F2937', fontSize: 15 
  },
  rowInput: { flexDirection: 'row' },
  switchRow: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, 
    height: 48, paddingHorizontal: 12 
  },

  saveBtn: { backgroundColor: '#FF5722', paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  disabledBtn: { opacity: 0.7 },
  saveBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 18 },
});