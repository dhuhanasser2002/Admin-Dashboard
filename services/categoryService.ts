// services/categoryService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Category {
  id: number;
  restaurantId: number;
  name: string;
}

const getStorageKey = (restaurantId: number) => `@categories_rest_${restaurantId}`;

export const getCategories = async (restaurantId: number): Promise<Category[]> => {
  try {
    const key = getStorageKey(restaurantId);
    const jsonValue = await AsyncStorage.getItem(key);
    if (jsonValue === null) {
      // بيانات وهمية
      if (restaurantId === 1) {
        const mockData: Category[] = [
          { id: 1, restaurantId: 1, name: 'مشويات' },
          { id: 2, restaurantId: 1, name: 'مشروبات' },
          { id: 3, restaurantId: 1, name: 'مقبلات' },
        ];
        await AsyncStorage.setItem(key, JSON.stringify(mockData));
        return mockData;
      }
      return [];
    }
    return JSON.parse(jsonValue);
  } catch (e) { return []; }
};

export const addCategory = async (restaurantId: number, name: string): Promise<Category> => {
  try {
    const key = getStorageKey(restaurantId);
    const cats = await getCategories(restaurantId);
    const newCat = { id: Date.now(), restaurantId, name };
    cats.push(newCat);
    await AsyncStorage.setItem(key, JSON.stringify(cats));
    return newCat;
  } catch (e) { throw e; }
};

export const deleteCategory = async (restaurantId: number, id: number): Promise<void> => {
  try {
    const key = getStorageKey(restaurantId);
    let cats = await getCategories(restaurantId);
    cats = cats.filter(c => c.id !== id);
    await AsyncStorage.setItem(key, JSON.stringify(cats));
  } catch (e) { throw e; }
};