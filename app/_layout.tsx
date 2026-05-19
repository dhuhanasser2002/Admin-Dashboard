// app/_layout.tsx
import { Stack, Redirect } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="bicycle-outline" size={60} color="#FFFFFF" />
        <Text style={styles.loadingAppName}>توصيلة</Text>
        <ActivityIndicator size="large" color="#FFFFFF" style={{ marginTop: 20 }} />
      </View>
    );
  }

  const inAuth = segments[0] === '(auth)';

  if (user) {
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="(auth)" redirect /> 
        <Stack.Screen name="(tabs)" redirect /> 
      </Stack>
    );
  } else if (!inAuth) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(admin)" redirect />
      <Stack.Screen name="(tabs)" redirect />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FF5722',
  },
  loadingAppName: {
    fontSize: 32, // تم تصحيح التكرار هنا
    fontWeight: 'bold', // تم تصحيح التكرار هنا
    color: '#FFFFFF', // تم تصحيح التكرار هنا
    marginTop: 10, // تم تصحيح التكرار هنا
  },
});