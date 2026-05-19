// services/menuService.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface MenuItem {
  id: number;
  restaurantId: number; // مهم جداً لربط الوجبة بالمطعم
  categoryId: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
}

const getStorageKey = (restaurantId: number) =>
  `@menu_items_rest_${restaurantId}`;

export const getMenuItems = async (
  restaurantId: number,
): Promise<MenuItem[]> => {
  try {
    const key = getStorageKey(restaurantId);
    const jsonValue = await AsyncStorage.getItem(key);

    if (jsonValue === null) {
      // بيانات وهمية افتراضية للمطعم رقم 1
      if (restaurantId === 1) {
        const mockData: MenuItem[] = [
          {
            id: 1,
            restaurantId: 1,
            categoryId: 1,
            name: "شاورما دجاج",
            description: "خبز عربي طازج مع لحم دجاج مشوي وصلصة خاصة",
            price: 18.0,
            image:
              "https://images.unsplash.com/photo-1561651188-d207bbec4ec3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
            isAvailable: true,
          },
          {
            id: 2,
            restaurantId: 1,
            categoryId: 2,
            name: "برجر كلاسيك",
            description: "قطعة لحم بقري 150غ مع جبنة شيدر وخس وطماطم",
            price: 25.0,
            image:
              "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
            isAvailable: true,
          },
          {
            id: 3,
            restaurantId: 1,
            categoryId: 3,
            name: "بطاطس مقلية",
            description: "بطاطس مقرمشة مع كاتشب ومايونيز",
            price: 8.0,
            image:
              "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
            isAvailable: false,
          },
        ];
        await AsyncStorage.setItem(key, JSON.stringify(mockData));
        return mockData;
      }
      return [];
    }
    return JSON.parse(jsonValue);
  } catch (e) {
    console.error("Failed to fetch menu items", e);
    return [];
  }
};

export const addMenuItem = async (
  restaurantId: number,
  item: Omit<MenuItem, "id" | "restaurantId">,
): Promise<MenuItem> => {
  try {
    const key = getStorageKey(restaurantId);
    const items = await getMenuItems(restaurantId);
    const newItem = { ...item, id: Date.now(), restaurantId };
    items.push(newItem);
    await AsyncStorage.setItem(key, JSON.stringify(items));
    return newItem;
  } catch (e) {
    throw e;
  }
};

export const updateMenuItem = async (
  restaurantId: number,
  id: number,
  updatedData: Partial<MenuItem>,
): Promise<void> => {
  try {
    const key = getStorageKey(restaurantId);
    let items = await getMenuItems(restaurantId);
    items = items.map((item) =>
      item.id === id ? { ...item, ...updatedData } : item,
    );
    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch (e) {
    throw e;
  }
};

export const deleteMenuItem = async (
  restaurantId: number,
  id: number,
): Promise<void> => {
  try {
    const key = getStorageKey(restaurantId);
    let items = await getMenuItems(restaurantId);
    items = items.filter((item) => item.id !== id);
    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch (e) {
    throw e;
  }
};

export const toggleItemAvailability = async (
  restaurantId: number,
  id: number,
): Promise<void> => {
  try {
    const key = getStorageKey(restaurantId);
    let items = await getMenuItems(restaurantId);
    items = items.map((item) =>
      item.id === id ? { ...item, isAvailable: !item.isAvailable } : item,
    );
    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch (e) {
    throw e;
  }
};
