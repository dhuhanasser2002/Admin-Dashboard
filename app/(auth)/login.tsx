import React, { useState } from 'react';
import { 
  ScrollView,
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform, 
  StyleSheet,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // تأكد من تثبيت هذه المكتبة
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('admin@delivery.com');
  const [password, setPassword] = useState('password');
  const { signIn, isLoading } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('خطأ', 'يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }
    try {
      await signIn(email, password);
    } catch (error: any) {
      // في بعض إصدارات TypeScript لا يُسمح بـ :any في catch، إذا ظهر خطأ هنا استبدلها بـ (error: unknown) ثم عالجها
      Alert.alert('فشل تسجيل الدخول', error?.message || 'حدث خطأ ما');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#FF5722" />
      
      {/* ScrollView لمنع تداخل الكيبورد مع الحقول */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        
        {/* الخلفية العلوية المنحنية */}
        <View style={styles.headerBackground}>
          <View style={styles.headerContent}>
            <Ionicons name="bicycle-outline" size={64} color="#FFFFFF" />
            <Text style={styles.appName}>توصيلة</Text>
            <Text style={styles.appSubtitle}>لوحة تحكم الإدارة</Text>
          </View>
        </View>

        {/* بطاقة تسجيل الدخول */}
        <View style={styles.formCard}>
          <Text style={styles.welcomeText}>مرحباً بك!</Text>
          <Text style={styles.loginPrompt}>سجل دخولك للمتابعة</Text>

          {/* حقل البريد الإلكتروني */}
          <View style={styles.inputGroup}>
            <Ionicons name="mail-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="البريد الإلكتروني"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* حقل كلمة المرور */}
          <View style={styles.inputGroup}>
            <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="كلمة المرور"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* زر تسجيل الدخول */}
          <TouchableOpacity 
            onPress={handleLogin} 
            disabled={isLoading}
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>تسجيل الدخول</Text>
            )}
          </TouchableOpacity>
        </View>
        
      </ScrollView>

      {/* دائرة زينة بالأسفل */}
      <View style={styles.bottomCircle} />
      
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F2',
    position: 'relative',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40, // مسافة أسفل لضمان ظهور الزر عند فتح الكيبورد
  },
  headerBackground: {
    backgroundColor: '#FF5722',
    height: 300,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerContent: {
    alignItems: 'center',
    marginTop: 40,
  },
  appName: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 10,
  },
  appSubtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 5,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -40, // لرفع البطاقة فوق الخلفية المنحنية
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  welcomeText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
    textAlign: 'left', // نستخدم left لتكون بداية النص طبيعية بجانب حقول الإدخال
  },
  loginPrompt: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 25,
    textAlign: 'left',
  },
  inputGroup: {
    flexDirection: 'row', // ترتيب الأيقونة بجانب الحقل
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    marginBottom: 16,
    paddingHorizontal: 15,
    height: 55,
    direction: 'ltr', // مهم جداً: لجعل الأيقونة دائماً على اليسار والكتابة من اليمين لليسار
  },
  inputIcon: {
    marginEnd: 10, // بديل لـ marginRight ليدعم اللغات المختلفة بشكل صحيح
  },
  input: {
    flex: 1, // ليأخذ الحقل المساحة المتبقية
    color: '#1F2937',
    fontSize: 16,
    paddingVertical: 0, // لإزالة المساحة الزائدة في أندرويد
    textAlign: 'right', // لأننا نجبر الـ direction على ltr، نجبر النص ليكون من اليمين
  },
  loginButton: {
    backgroundColor: '#FF5722',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#FF5722',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  loginButtonDisabled: {
    opacity: 0.7,
    elevation: 0,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  bottomCircle: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FF5722',
    opacity: 0.1,
  }
});