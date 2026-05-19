// app/(admin)/settings.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

// 1. تم إخراج المكون للخارج لتجنب الأخطاء الـ TypeScript ومشاكل الأداء
const SettingItem = ({ icon, title, color, onPress }: { icon: any; title: string; color: string; onPress?: () => void }) => (
  <TouchableOpacity style={styles.settingItem} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.settingIconBox, { backgroundColor: color + '15' }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <Text style={styles.settingText}>{title}</Text>
    <Ionicons name="chevron-back-outline" size={20} color="#D1D5DB" />
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const { signOut, user } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'خروج', style: 'destructive', onPress: signOut },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF5722" />
      <View style={styles.headerBackground}>
        <Text style={styles.headerTitle}>الإعدادات</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* بطاقة الملف الشخصي */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person-outline" size={32} color="#FFFFFF" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.email || 'المدير العام'}</Text>
            <Text style={styles.profileRole}>مدير النظام</Text>
          </View>
        </View>

        {/* قائمة الإعدادات */}
        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>عام</Text>
          <View style={styles.groupCard}>
            <SettingItem icon="notifications-outline" title="الإشعارات" color="#F59E0B" />
            <SettingItem icon="language-outline" title="اللغة" color="#3B82F6" />
            <SettingItem icon="shield-checkmark-outline" title="الخصوصية والأمان" color="#10B981" />
          </View>
        </View>

        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>التطبيق</Text>
          <View style={styles.groupCard}>
            <SettingItem icon="help-circle-outline" title="المساعدة والدعم" color="#8B5CF6" />
            <SettingItem icon="information-circle-outline" title="حول التطبيق" color="#6B7280" />
          </View>
        </View>

        {/* زر تسجيل الخروج */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          <Text style={styles.logoutText}>تسجيل الخروج</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F2' },
  headerBackground: {
    backgroundColor: '#FF5722',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFFFFF' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  
  // Profile Card
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF5722',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
  profileRole: { fontSize: 14, color: '#6B7280', marginTop: 2 },
  
  // Settings Groups
  settingsGroup: { marginBottom: 24 },
  groupTitle: { fontSize: 16, fontWeight: 'bold', color: '#6B7280', marginBottom: 10, marginLeft: 5 },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: { flex: 1, fontSize: 16, color: '#1F2937', fontWeight: '500' },
  
  // Logout
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    marginTop: 10,
  },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});