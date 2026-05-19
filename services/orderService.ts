// services/orderService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@orders_data';

export type OrderStatus = 'new' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
export type PaymentStatus = 'paid' | 'unpaid';

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  itemsCount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'cash' | 'card'; // طريقة الدفع
  paymentStatus: PaymentStatus;   // حالة الدفع
  createdAt: string;
}

export const getOrders = async (): Promise<Order[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue === null) {
      const initialData: Order[] = [
        { id: 1, orderNumber: '#1024', customerName: 'أحمد محمد', customerPhone: '0512345678', itemsCount: 3, totalAmount: 85.50, status: 'new', paymentMethod: 'cash', paymentStatus: 'unpaid', createdAt: 'منذ 5 دقائق' },
        { id: 2, orderNumber: '#1023', customerName: 'سارة خالد', customerPhone: '0598765432', itemsCount: 1, totalAmount: 120.00, status: 'preparing', paymentMethod: 'card', paymentStatus: 'paid', createdAt: 'منذ 20 دقيقة' },
        { id: 3, orderNumber: '#1022', customerName: 'محمد علي', customerPhone: '0555512345', itemsCount: 2, totalAmount: 45.75, status: 'delivering', paymentMethod: 'cash', paymentStatus: 'unpaid', createdAt: 'منذ ساعة' },
        { id: 4, orderNumber: '#1021', customerName: 'نورة سعد', customerPhone: '0544498765', itemsCount: 5, totalAmount: 210.00, status: 'delivered', paymentMethod: 'card', paymentStatus: 'paid', createdAt: 'اليوم 10:30 ص' },
      ];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
      return initialData;
    }
    return JSON.parse(jsonValue);
  } catch (e) { return []; }
};

export const updateOrderStatus = async (id: number, status: OrderStatus): Promise<void> => {
  try {
    let orders = await getOrders();
    orders = orders.map(order => order.id === id ? { ...order, status } : order);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch (e) { throw e; }
};

export const updatePaymentStatus = async (id: number, paymentStatus: PaymentStatus): Promise<void> => {
  try {
    let orders = await getOrders();
    orders = orders.map(order => order.id === id ? { ...order, paymentStatus } : order);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch (e) { throw e; }
};