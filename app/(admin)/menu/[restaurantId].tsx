// app/(admin)/menu/[restaurantId].tsx
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, StatusBar, Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, RefreshControl, Image, Switch, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as MenuService from '../../../services/menuService';
import * as CategoryService from '../../../services/categoryService';
import { MenuItem } from '../../../services/menuService';
import { Category } from '../../../services/categoryService';

interface FormData { name: string; description: string; price: string; image: string; isAvailable: boolean; categoryId: number | null; }

export default function MenuScreen() {
  const { restaurantId, restaurantName } = useLocalSearchParams<{ restaurantId: string; restaurantName: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const restId = parseInt(restaurantId);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<number | null>(null); // null = الكل

  const [isItemModalVisible, setIsItemModalVisible] = useState(false);
  const [isCatModalVisible, setIsCatModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({ name: '', description: '', price: '', image: '', isAvailable: true, categoryId: null });
  const [catName, setCatName] = useState('');

  const loadData = async () => {
    try {
      const catsData = await CategoryService.getCategories(restId);
      const itemsData = await MenuService.getMenuItems(restId);
      setCategories(catsData);
      setMenuItems(itemsData);
    } catch (error) {} finally { setIsFetching(false); setRefreshing(false); }
  };

  useEffect(() => { loadData(); }, [restId]);
  const onRefresh = () => { setRefreshing(true); loadData(); };

  const filteredItems = activeCategory === null ? menuItems : menuItems.filter(item => item.categoryId === activeCategory);

  // Category Actions
  const handleAddCategory = async () => {
    if (!catName) return;
    await CategoryService.addCategory(restId, catName);
    setCatName(''); setIsCatModalVisible(false); loadData();
  };
  const handleDeleteCategory = (id: number, name: string) => {
    Alert.alert(`حذف "${name}"`, 'سيتم حذف التصنيف. الوجبات بداخله ستبقى لكن بدون تصنيف.', [
      { text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: async () => { await CategoryService.deleteCategory(restId, id); if(activeCategory === id) setActiveCategory(null); loadData(); } }
    ]);
  };

  // Item Actions
  const handleAddItem = () => { setIsEditing(false); setCurrentId(null); setFormData({ name: '', description: '', price: '', image: '', isAvailable: true, categoryId: activeCategory }); setIsItemModalVisible(true); };
  const handleEditItem = (item: MenuItem) => { setIsEditing(true); setCurrentId(item.id); setFormData({ name: item.name, description: item.description, price: item.price.toString(), image: item.image, isAvailable: item.isAvailable, categoryId: item.categoryId }); setIsItemModalVisible(true); };
  
  const handleSaveItem = async () => {
    if (!formData.name || !formData.price || !formData.categoryId) { Alert.alert('خطأ', 'يرجى تعبئة الحقول الإلزامية واختيار التصنيف'); return; }
    setIsLoading(true);
    try {
      const imageUrl = formData.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';
      if (isEditing && currentId) {
        await MenuService.updateMenuItem(restId, currentId, {
          name: formData.name, description: formData.description,
          price: parseFloat(formData.price) || 0, image: imageUrl,
          isAvailable: formData.isAvailable, categoryId: formData.categoryId
        });
      } else {
        await MenuService.addMenuItem(restId, {
          name: formData.name, description: formData.description,
          price: parseFloat(formData.price) || 0, image: imageUrl,
          isAvailable: formData.isAvailable, categoryId: formData.categoryId
        });
      }
      setIsItemModalVisible(false); Keyboard.dismiss(); loadData();
    } catch (error) { Alert.alert('خطأ', 'فشل حفظ الوجبة'); } finally { setIsLoading(false); }
  };

  const handleDeleteItem = (id: number) => {
    Alert.alert('حذف الوجبة', 'هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: async () => { await MenuService.deleteMenuItem(restId, id); loadData(); } }
    ]);
  };

  const toggleAvailability = async (id: number) => {
    await MenuService.toggleItemAvailability(restId, id); loadData();
  };

  const getCategoryName = (catId: number) => categories.find(c => c.id === catId)?.name || 'غير مصنف';

  const renderItemCard = ({ item }: { item: MenuItem }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <View style={styles.cardTopRow}>
          <View style={styles.titleContainer}>
            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text>
          </View>
          <TouchableOpacity onPress={() => toggleAvailability(item.id)} style={styles.statusDotContainer}>
            <View style={[styles.statusDot, { backgroundColor: item.isAvailable ? '#10B981' : '#EF4444' }]} />
            <Text style={styles.statusText}>{item.isAvailable ? 'متاح' : 'غير متاح'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardBottomRow}>
          <View>
            <Text style={styles.catLabel}>{getCategoryName(item.categoryId)}</Text>
            <Text style={styles.priceText}>{item.price.toFixed(2)} ر.س</Text>
          </View>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={() => handleEditItem(item)}>
              <Ionicons name="pencil-outline" size={16} color="#4B5563" />
            </TouchableOpacity>
            <View style={styles.actionSeparator} />
            <TouchableOpacity style={styles.actionButton} onPress={() => handleDeleteItem(item.id)}>
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  if (isFetching) return <View style={styles.centered}><ActivityIndicator size="large" color="#FF5722" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF5722" />
      
      {/* Header */}
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>{restaurantName || 'قائمة الطعام'}</Text>
            <Text style={styles.headerSubtitle}>{menuItems.length} وجبة في المنيو</Text>
          </View>
        </View>
      </View>

      {/* Categories Filter */}
      <View style={styles.catFilterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catFilterList}>
          <TouchableOpacity style={[styles.catChip, activeCategory === null && styles.activeCatChip]} onPress={() => setActiveCategory(null)}>
            <Text style={[styles.catChipText, activeCategory === null && styles.activeCatChipText]}>الكل</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity key={cat.id} style={[styles.catChip, activeCategory === cat.id && styles.activeCatChip]} onPress={() => setActiveCategory(cat.id)} onLongPress={() => handleDeleteCategory(cat.id, cat.name)}>
              <Text style={[styles.catChipText, activeCategory === cat.id && styles.activeCatChipText]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.addCatChip} onPress={() => setIsCatModalVisible(true)}>
            <Ionicons name="add" size={18} color="#FF5722" />
            <Text style={styles.addCatText}>تصنيف</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Menu Items List */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItemCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF5722']} />}
        ListEmptyComponent={<View style={styles.centered}><Ionicons name="pizza-outline" size={50} color="#D1D5DB" /><Text style={{ color: '#9CA3AF', marginTop: 10 }}>لا توجد وجبات في هذا التصنيف</Text></View>}
      />

      {/* FAB Add Item */}
      <TouchableOpacity style={styles.fab} onPress={handleAddItem} activeOpacity={0.8}>
        <Ionicons name="add-outline" size={24} color="#FFFFFF" />
        <Text style={styles.fabText}>إضافة وجبة</Text>
      </TouchableOpacity>

      {/* Modal Add/Edit Item */}
      <Modal animationType="slide" transparent={true} visible={isItemModalVisible} onRequestClose={() => setIsItemModalVisible(false)}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{isEditing ? 'تعديل الوجبة' : 'وجبة جديدة'}</Text>
                <TouchableOpacity onPress={() => setIsItemModalVisible(false)} style={styles.closeBtn}><Ionicons name="close" size={24} color="#6B7280" /></TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled">
                <View style={styles.inputGroup}><Text style={styles.inputLabel}>اسم الوجبة *</Text><TextInput style={styles.textInput} placeholder="مثال: شاورما دجاج" value={formData.name} onChangeText={(t) => setFormData(p => ({...p, name: t}))} /></View>
                <View style={styles.inputGroup}><Text style={styles.inputLabel}>الوصف</Text><TextInput style={[styles.textInput, { height: 80 }]} placeholder="مكونات الوجبة..." value={formData.description} onChangeText={(t) => setFormData(p => ({...p, description: t}))} multiline /></View>
                
                {/* Category Selector inside Form */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>التصنيف *</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catSelectorList}>
                    {categories.map(cat => (
                      <TouchableOpacity key={cat.id} style={[styles.catSelectChip, formData.categoryId === cat.id && styles.activeCatSelectChip]} onPress={() => setFormData(p => ({...p, categoryId: cat.id}))}>
                        <Text style={[styles.catSelectText, formData.categoryId === cat.id && styles.activeCatSelectText]}>{cat.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.rowInput}>
                  <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}><Text style={styles.inputLabel}>السعر (ر.س) *</Text><TextInput style={styles.textInput} placeholder="25.00" value={formData.price} onChangeText={(t) => setFormData(p => ({...p, price: t}))} keyboardType="decimal-pad" /></View>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>الحالة</Text>
                    <View style={styles.switchRow}>
                      <Text style={{ color: formData.isAvailable ? '#10B981' : '#EF4444', fontWeight: '600' }}>{formData.isAvailable ? 'متاح' : 'غير متاح'}</Text>
                      <Switch trackColor={{ false: "#E5E7EB", true: "#FF5722" }} thumbColor="#FFFFFF" onValueChange={(v) => setFormData(p => ({...p, isAvailable: v}))} value={formData.isAvailable} />
                    </View>
                  </View>
                </View>
                <View style={styles.inputGroup}><Text style={styles.inputLabel}>رابط الصورة</Text><TextInput style={styles.textInput} placeholder="https://..." value={formData.image} onChangeText={(t) => setFormData(p => ({...p, image: t}))} keyboardType="url" /></View>
              </ScrollView>

              <TouchableOpacity style={[styles.saveBtn, isLoading && styles.disabledBtn]} onPress={handleSaveItem} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveBtnText}>{isEditing ? 'حفظ التعديلات' : 'إضافة الوجبة'}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Add Category */}
      <Modal animationType="fade" transparent={true} visible={isCatModalVisible} onRequestClose={() => setIsCatModalVisible(false)}>
        <View style={styles.catModalOverlay}>
          <View style={styles.catModalContent}>
            <Text style={styles.catModalTitle}>إضافة تصنيف جديد</Text>
            <TextInput style={styles.catTextInput} placeholder="اسم التصنيف (مثال: مشروبات)" value={catName} onChangeText={setCatName} autoFocus />
            <View style={styles.catModalActions}>
              <TouchableOpacity style={styles.catCancelBtn} onPress={() => setIsCatModalVisible(false)}><Text style={styles.catCancelText}>إلغاء</Text></TouchableOpacity>
              <TouchableOpacity style={styles.catSaveBtn} onPress={handleAddCategory}><Text style={styles.catSaveText}>إضافة</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  headerWrapper: { backgroundColor: '#FF5722', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingBottom: 15, elevation: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },

  // Category Filter
  catFilterContainer: { backgroundColor: '#FFFFFF', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  catFilterList: { paddingHorizontal: 20, alignItems: 'center' },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', marginRight: 8 },
  activeCatChip: { backgroundColor: '#FF5722' },
  catChipText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  activeCatChipText: { color: '#FFFFFF' },
  addCatChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#FF5722', borderStyle: 'dashed' },
  addCatText: { fontSize: 13, color: '#FF5722', fontWeight: '600', marginLeft: 4 },

  // List & Card
  listContent: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, marginBottom: 16, flexDirection: 'row', overflow: 'hidden', height: 120, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 4 },
  cardImage: { width: 120, height: '100%', resizeMode: 'cover' },
  cardContent: { flex: 1, padding: 12, justifyContent: 'space-between' },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleContainer: { flex: 1, marginRight: 8 },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 2 },
  itemDesc: { fontSize: 12, color: '#9CA3AF' },
  statusDotContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  statusText: { fontSize: 11, fontWeight: '600', color: '#4B5563' },
  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 },
  catLabel: { fontSize: 11, color: '#4F46E5', fontWeight: '600', marginBottom: 2 },
  priceText: { fontSize: 16, fontWeight: 'bold', color: '#FF5722' },
  actionsContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 8, padding: 2 },
  actionButton: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  actionSeparator: { width: 1, height: 16, backgroundColor: '#E5E7EB' },

  // FAB
  fab: { position: 'absolute', bottom: 25, left: 20, right: 20, height: 56, borderRadius: 28, backgroundColor: '#FF5722', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#FF5722', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 10 },
  fabText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  // Item Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '90%' },
  modalHandle: { width: 40, height: 4, backgroundColor: '#E5E7EB', borderRadius: 2, alignSelf: 'center', marginBottom: 15 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  closeBtn: { width: 36, height: 36, backgroundColor: '#F3F4F6', borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  textInput: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, height: 48, paddingHorizontal: 12, color: '#1F2937', fontSize: 15, textAlignVertical: 'top' },
  rowInput: { flexDirection: 'row' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, height: 48, paddingHorizontal: 12 },
  saveBtn: { backgroundColor: '#FF5722', paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  disabledBtn: { opacity: 0.7 },
  saveBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 18 },

  // Category Selector inside Item Form
  catSelectorList: { paddingVertical: 5 },
  catSelectChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: '#F3F4F6', marginRight: 8 },
  activeCatSelectChip: { backgroundColor: '#FF5722' },
  catSelectText: { fontSize: 13, color: '#4B5563', fontWeight: '600' },
  activeCatSelectText: { color: '#FFFFFF' },

  // Category Modal
  catModalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  catModalContent: { backgroundColor: '#FFFFFF', width: '85%', borderRadius: 20, padding: 20 },
  catModalTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 15, textAlign: 'center' },
  catTextInput: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, height: 48, paddingHorizontal: 12, marginBottom: 20, color: '#1F2937' },
  catModalActions: { flexDirection: 'row', justifyContent: 'space-between' },
  catCancelBtn: { flex: 1, marginRight: 10, height: 45, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: '#F3F4F6' },
  catCancelText: { color: '#6B7280', fontWeight: 'bold' },
  catSaveBtn: { flex: 1, height: 45, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: '#FF5722' },
  catSaveText: { color: '#FFFFFF', fontWeight: 'bold' },
});