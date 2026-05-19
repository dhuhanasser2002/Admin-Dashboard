// services/restaurantService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@restaurants_data';

export interface Restaurant {
  id: number;
  name: string;
  category: string;
  status: 'active' | 'inactive';
  rating: number;
  image: string; // تم إضافة حقل الصورة
}

export const getRestaurants = async (): Promise<Restaurant[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue === null) {
      const initialData: Restaurant[] = [
        { 
          id: 1, 
          name: 'مطعم شاورما الشام', 
          category: 'مشويات • شاورما', 
          status: 'active', 
          rating: 4.8, 
          image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60' 
        },
        { 
          id: 2, 
          name: 'مطعم البيت السعودي', 
          category: 'وجبات سريعة • برجر', 
          status: 'active', 
          rating: 4.5, 
          image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60' 
        },
        { 
          id: 3, 
          name: 'مقهى القهوة المختصة', 
          category: 'مشروبات • حلويات', 
          status: 'inactive', 
          rating: 4.2, 
          image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60' 
        },
      ];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
      return initialData;
    }
    return JSON.parse(jsonValue);
  } catch (e) {
    console.error("Failed to fetch restaurants", e);
    return [];
  }
};

export const addRestaurant = async (restaurant: Omit<Restaurant, 'id'>): Promise<Restaurant> => {
  try {
    const restaurants = await getRestaurants();
    const newId = restaurants.length > 0 ? Math.max(...restaurants.map(r => r.id)) + 1 : 1;
    const newRestaurant = { ...restaurant, id: newId };
    restaurants.push(newRestaurant);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
    return newRestaurant;
  } catch (e) {
    console.error("Failed to add restaurant", e);
    throw e;
  }
};

export const updateRestaurant = async (id: number, updatedData: Partial<Restaurant>): Promise<void> => {
  try {
    let restaurants = await getRestaurants();
    restaurants = restaurants.map(res => res.id === id ? { ...res, ...updatedData } : res);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
  } catch (e) {
    console.error("Failed to update restaurant", e);
    throw e;
  }
};

export const deleteRestaurant = async (id: number): Promise<void> => {
  try {
    let restaurants = await getRestaurants();
    restaurants = restaurants.filter(res => res.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
  } catch (e) {
    console.error("Failed to delete restaurant", e);
    throw e;
  }
};

export const toggleRestaurantStatus = async (id: number): Promise<void> => {
  try {
    let restaurants = await getRestaurants();
    restaurants = restaurants.map(res => 
      res.id === id ? { ...res, status: res.status === 'active' ? 'inactive' : 'active' } : res
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
  } catch (e) {
    console.error("Failed to toggle status", e);
    throw e;
  }
};




/*// مثال لتحويل دالة الجلب عند ربط Laravel
export const getRestaurants = async (): Promise<Restaurant[]> => {
  try {
    // 1. تم حذف كود AsyncStorage
    // 2. تم إضافة كود Axios
    const response = await axios.get('http://your-domain.com/api/restaurants');
    return response.data; 
  } catch (e) {
    console.error("Failed to fetch restaurants", e);
    return [];
  }
}; */
