import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { startCashfreePayment } from '../utils/CashfreePaymentScreen';

interface Dish {
  name: string;
  uri: any;
  rating: number;
  price: number;
  description: string;
  isVeg?: boolean;
  quantity: number;
}

interface Coupon {
  code: string;
  description: string;
  discount: number;
  type: 'percentage' | 'flat';
  minOrderValue?: number;
  maxDiscount?: number;
}

type RootStackParamList = {
  Cart: { cartItems: Dish[] };
  ChefMenu: undefined;
  OrderStatus: {
    orderId: string;
    estimatedTime: string;
    deliveryAddress: string;
    savings: number;
    itemCount: number;
  };
};

type CartScreenRouteProp = RouteProp<RootStackParamList, 'Cart'>;

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const API_BASE_URL = process.env.API_BASE_URL || 'https://svaadya-backend.onrender.com';

const CartScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<CartScreenRouteProp>();
  const [cartItems, setCartItems] = useState<Dish[]>(route.params?.cartItems || []);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [showCouponBox, setShowCouponBox] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          Alert.alert('Error', 'Please log in to view coupons.');
          setAvailableCoupons([]);
          return;
        }

        setIsLoading(true);
        const res = await fetch(`${API_BASE_URL}/promos`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userId}`,
          },
        });
        const data = await res.json();
        console.log('GET /promos response:', data);

        if (data.success && Array.isArray(data.promos)) {
          const mappedCoupons: Coupon[] = data.promos.map((promo: any) => ({
            code: promo.code,
            description: promo.description,
            discount: promo.discountPercent || promo.discountAmount || 0,
            type: promo.discountPercent ? 'percentage' : 'flat',
            minOrderValue: promo.minOrderAmount,
            maxDiscount: promo.maxDiscount,
          }));
          console.log('Mapped coupons:', mappedCoupons);
          setAvailableCoupons(mappedCoupons);
        } else {
          console.error('Failed to fetch coupons:', data.error || 'Invalid response');
          Alert.alert('Error', data.error || 'Failed to fetch coupons.');
          setAvailableCoupons([]);
        }
      } catch (err) {
        console.error('Error fetching coupons:', err);
        Alert.alert('Error', 'Failed to fetch coupons. Please check your network.');
        setAvailableCoupons([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  useEffect(() => {
    if (cartItems.length === 0) {
      Alert.alert('Cart Empty', 'Your cart is empty. Return to menu?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }
  }, [cartItems, navigation]);

  const incrementQty = useCallback((name: string) => {
    const updated = cartItems.map(item =>
      item.name === name ? { ...item, quantity: item.quantity + 1 } : item
    );
    setCartItems(updated);
  }, [cartItems]);

  const decrementQty = useCallback((name: string) => {
    const updated = cartItems
      .map(item => {
        if (item.name === name) {
          if (item.quantity > 1) {
            return { ...item, quantity: item.quantity - 1 };
          } else {
            return null;
          }
        }
        return item;
      })
      .filter(Boolean) as Dish[];
    setCartItems(updated);
  }, [cartItems]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const couponDiscount = coupon
    ? coupon.type === 'percentage'
      ? Math.min((subtotal * coupon.discount) / 100, coupon.maxDiscount || Infinity)
      : coupon.discount
    : 0;
  const deliveryCharge = subtotal > 0 ? 64 : 0;
  const gst = subtotal * 0.05;
  const total = subtotal + deliveryCharge + gst - couponDiscount;

  const toggleExpand = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  }, [expanded]);

  const toggleCouponBox = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowCouponBox(!showCouponBox);
  }, [showCouponBox]);

  const applyCoupon = async (couponCode: string, minOrderValue?: number) => {
    if (minOrderValue && subtotal < minOrderValue) {
      Alert.alert('Error', `Minimum order value of ₹${minOrderValue} required.`);
      return;
    }

    try {
      const userId = await AsyncStorage.getItem('userId');
     

      setIsLoading(true);
      const res = await fetch(`${API_BASE_URL}/apply-coupon`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userId}`,
        },
        body: JSON.stringify({
          userId,
          couponCode: couponCode.toUpperCase(),
          orderAmount: subtotal,
        }),
      });
      const data = await res.json();
      console.log('POST /apply-coupon response:', data);

      if (data.success) {
        const selectedCoupon = availableCoupons.find(
          c => c.code.toUpperCase() === couponCode.toUpperCase()
        );
        if (!selectedCoupon) {
          setCoupon(null);
          Alert.alert('Error', 'Coupon details not found');
          return;
        }

        setCoupon({
          code: couponCode.toUpperCase(),
          description: selectedCoupon.description || 'Discount applied',
          discount: data.discount,
          type: selectedCoupon.type,
          minOrderValue: selectedCoupon.minOrderValue,
          maxDiscount: selectedCoupon.maxDiscount,
        });
        console.log('Applied coupon:', {
          code: couponCode.toUpperCase(),
          discount: data.discount,
          type: selectedCoupon.type,
        });
      } else {
        setCoupon(null);
        Alert.alert('Error', data.error || 'Invalid coupon');
      }
    } catch (err) {
      setCoupon(null);
      console.error('Error applying coupon:', err);
      Alert.alert('Error', 'Failed to apply coupon. Please check your network.');
    } finally {
      setIsLoading(false);
      setShowCouponBox(false);
    }
  };

  const handlePayment = async () => {
    if (isPaymentLoading) return;
    setIsPaymentLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        Alert.alert('Error', 'Please log in to proceed with payment.');
        return;
      }

      const orderData = {
        orderId: 'ORDER_' + Date.now(),
        orderAmount: total.toFixed(2),
        customerName: 'Bharat Kumar',
        customerPhone: '9876543210',
        customerEmail: 'bharat@example.com',
      };

      console.log('Sending create-order-token request:', orderData);
      const response = await fetch(`${API_BASE_URL}/create-order-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();
      console.log('Response from create-order-token:', data);

      if (!data.success || !data.payment_session_id || !data.order_id) {
        throw new Error(data.message || 'Invalid response from server');
      }

      await startCashfreePayment(data.payment_session_id, data.order_id, navigation);
    } catch (error: any) {
      console.error('Payment error:', error);
      Alert.alert('Error', `Failed to initiate UPI payment: ${error.message || 'Unknown error'}`);
    } finally {
      setIsPaymentLoading(false);
    }
  };

  const removeCoupon = useCallback(() => {
    setCoupon(null);
  }, []);

  const renderItem = useCallback(({ item }: { item: Dish }) => (
    <View style={styles.itemContainer}>
      {item.isVeg !== undefined && item.isVeg && <View style={styles.vegIcon} />}
      <Text style={styles.name}>{item.name}</Text>
      <View style={styles.qtyControls}>
        <TouchableOpacity
          accessibilityLabel={`Decrease quantity of ${item.name}`}
          style={styles.qtyBtn}
          onPress={() => decrementQty(item.name)}
        >
          <Text style={styles.qtyBtnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity
          accessibilityLabel={`Increase quantity of ${item.name}`}
          style={styles.qtyBtn}
          onPress={() => incrementQty(item.name)}
        >
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.price}>₹{(item.price * item.quantity).toFixed(0)}</Text>
    </View>
  ), [incrementQty, decrementQty]);

  const renderFooter = useCallback(() => (
    <View style={{ paddingBottom: 16 }}>
      {cartItems.length > 0 && (
        <View style={styles.savingsCorner}>
          <Text style={styles.sectionTitle}>SAVINGS CORNER</Text>
          <TouchableOpacity
            accessibilityLabel="Toggle coupon selection"
            onPress={toggleCouponBox}
            style={styles.rowBetween}
          >
            <Text style={styles.rowLabel}>Apply Coupon</Text>
            <Text style={styles.rowAction}>{coupon ? 'Applied' : '>'}</Text>
          </TouchableOpacity>
          {coupon && (
            <TouchableOpacity
              accessibilityLabel={`Remove coupon ${coupon.code}`}
              onPress={removeCoupon}
              style={styles.rowBetween}
            >
              <Text style={styles.rowLabel}>Remove Coupon ({coupon.code})</Text>
              <Text style={styles.rowAction}>X</Text>
            </TouchableOpacity>
          )}
          {showCouponBox && (
            <View style={{ marginTop: 8 }}>
              <Text style={styles.sectionTitle}>Available Coupons</Text>
              {isLoading ? (
                <Text style={styles.rowLabel}>Loading coupons...</Text>
              ) : availableCoupons.length > 0 ? (
                availableCoupons.map(coupon => (
                  <View key={coupon.code} style={styles.couponRow}>
                    <View>
                      <Text style={styles.rowLabel}>
                        {coupon.code} - {coupon.description}
                      </Text>
                      <Text style={styles.couponDetails}>
                        {coupon.minOrderValue ? `Min. order ₹${coupon.minOrderValue}` : ''}
                        {coupon.maxDiscount ? ` | Max discount ₹${coupon.maxDiscount}` : ''}
                      </Text>
                    </View>
                    <TouchableOpacity
                      accessibilityLabel={`Apply coupon ${coupon.code}`}
                      style={[
                        styles.applyButton,
                        isLoading || (coupon.minOrderValue && subtotal < coupon.minOrderValue)
                          ? styles.disabledButton
                          : {},
                      ]}
                      onPress={() => applyCoupon(coupon.code, coupon.minOrderValue)}
                      disabled={Boolean(
                        isLoading || (coupon.minOrderValue && subtotal < coupon.minOrderValue)
                      )}
                    >
                      <Text style={styles.applyButtonText}>Apply</Text>
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <Text style={styles.rowLabel}>No coupons available</Text>
              )}
            </View>
          )}
        </View>
      )}

      {cartItems.length > 0 && (
        <TouchableOpacity
          accessibilityLabel="Toggle bill details"
          onPress={toggleExpand}
          style={styles.toPaySummary}
        >
          <Text style={styles.payAmountTitle}>To Pay ₹{total.toFixed(0)}</Text>
          <Text style={styles.saved}>₹{couponDiscount.toFixed(0)} saved on the total!</Text>
        </TouchableOpacity>
      )}

      {expanded && cartItems.length > 0 && (
        <View style={styles.billDetails}>
          <View style={styles.billRow}>
            <Text>Item Total</Text>
            <Text>₹{subtotal.toFixed(0)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text>Delivery Fee | 5.0 kms</Text>
            <Text>₹{deliveryCharge.toFixed(0)}</Text>
          </View>
          {couponDiscount > 0 && (
            <View style={styles.billRow}>
              <Text>Coupon Applied ({coupon?.code})</Text>
              <Text style={{ color: 'green' }}>-₹{couponDiscount.toFixed(0)}</Text>
            </View>
          )}
          <View style={styles.billRow}>
            <Text>GST & Other Charges</Text>
            <Text>₹{gst.toFixed(2)}</Text>
          </View>
          <View style={[styles.billRow, { marginTop: 8 }]}>
            <Text style={styles.totalPay}>To Pay</Text>
            <Text style={styles.totalPay}>₹{total.toFixed(0)}</Text>
          </View>
        </View>
      )}
    </View>
  ), [cartItems, coupon, expanded, showCouponBox, isLoading, couponDiscount, subtotal, deliveryCharge, gst, total, toggleExpand, toggleCouponBox, removeCoupon]);

  return (
    <View style={styles.container}>
      <FlatList
        data={cartItems}
        keyExtractor={item => item.name}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 8, paddingBottom: 80 }}
        ListFooterComponent={renderFooter}
      />
      {cartItems.length > 0 && (
        <View style={styles.paymentFooter}>
          <TouchableOpacity
            accessibilityLabel="Proceed to payment"
            style={[styles.payButton, isPaymentLoading && styles.disabledButton]}
            onPress={handlePayment}
            disabled={isPaymentLoading}
          >
            <Text style={styles.payButtonText}>
              {isPaymentLoading ? 'Processing...' : `Pay ₹${total.toFixed(0)} /-`}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDFDFD' },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 20,
    marginHorizontal: 16,
    marginBottom: 8,
    alignItems: 'center',
    borderBottomColor: '#DDCFC1',
    borderBottomWidth: 1,
  },
  vegIcon: {
    width: 12,
    height: 12,
    borderWidth: 1,
    borderColor: 'green',
    borderRadius: 2,
    backgroundColor: 'white',
    marginRight: 8,
  },
  name: { fontSize: 14, color: '#D62828', fontWeight: '600', flex: 1 },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#218838',
    borderRadius: 6,
    marginHorizontal: 8,
  },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 4 },
  qtyBtnText: { color: '#218838', fontSize: 14 },
  qtyText: { fontSize: 14, color: '#333', paddingHorizontal: 8 },
  price: { fontSize: 14, color: '#D62828', fontWeight: '600' },
  savingsCorner: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderBottomColor: '#DDCFC1',
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#777',
    marginBottom: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  rowLabel: { fontSize: 14, color: '#333' },
  rowAction: { fontSize: 14, color: '#999' },
  toPaySummary: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginHorizontal: 16,
    marginVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  payAmountTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  saved: { fontSize: 13, color: 'green' },
  billDetails: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalPay: { fontSize: 16, fontWeight: 'bold', color: '#D62828' },
  paymentFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#CCC',
  },
  payButton: {
    backgroundColor: '#218838',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
  },
  payButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  disabledButton: { backgroundColor: '#999' },
  couponRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  couponDetails: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  applyButton: {
    backgroundColor: '#D62828',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default CartScreen;