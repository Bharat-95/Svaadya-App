import { Alert, Platform } from 'react-native';
import {
  CFPaymentGatewayService,
  CFErrorResponse,
} from 'react-native-cashfree-pg-sdk';
import {
  CFUPIIntentCheckoutPayment,
  CFDropCheckoutPayment,
  CFEnvironment,
  CFSession,
  CFThemeBuilder,
} from 'cashfree-pg-api-contract';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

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

interface Dish {
  name: string;
  uri: any;
  rating: number;
  price: number;
  description: string;
  isVeg?: boolean;
  quantity: number;
}

const API_BASE_URL = process.env.API_BASE_URL || 'http://192.168.0.103:3000';

export const startCashfreePayment = async (
  paymentSessionId: string,
  orderId: string,
  navigation: NativeStackNavigationProp<RootStackParamList>
) => {
  try {
    if (!['android', 'ios'].includes(Platform.OS)) {
      throw new Error(`Unsupported platform: ${Platform.OS}`);
    }

    console.log('Starting payment:', { paymentSessionId, orderId, platform: Platform.OS });

    const session = new CFSession(paymentSessionId, orderId, CFEnvironment.SANDBOX);
    console.log('Session created:', JSON.stringify(session));

    const theme = new CFThemeBuilder()
      .setNavigationBarBackgroundColor('#E64A19')
      .setNavigationBarTextColor('#FFFFFF')
      .setButtonBackgroundColor('#FFC107')
      .setButtonTextColor('#FFFFFF')
      .setPrimaryTextColor('#212121')
      .setSecondaryTextColor('#757575')
      .build();

    const payment = Platform.OS === 'android'
      ? new CFUPIIntentCheckoutPayment(session, theme)
      : new CFDropCheckoutPayment(session, null, theme);
    console.log(`Payment object created for ${Platform.OS}`);

    CFPaymentGatewayService.setCallback({
      onVerify: async (orderID: string) => {
        console.log('Payment success:', orderID);
        try {
          const response = await fetch(`${API_BASE_URL}/verify-order/${orderID}`);
          const data = await response.json();
          console.log('Order verification:', data);
          if (!data.success) {
            throw new Error(data.message || 'Order verification failed');
          }
          navigation.navigate('OrderStatus', {
            orderId: orderID,
            estimatedTime: data.estimatedTime || '6 mins',
            deliveryAddress: data.deliveryAddress || 'Unknown',
            savings: data.savings || 0,
            itemCount: data.itemCount || 0,
          });
        } catch (error: any) {
          console.error('Verification error:', error);
          Alert.alert('⚠️ Verification Error', 'Payment succeeded but failed to verify order');
        }
      },
      onError: async (error: CFErrorResponse, orderID: string) => {
        console.error('Payment failed:', {
          message: error.getMessage(),
          code: error.getCode(),
          orderID,
        });
        try {
          const response = await fetch(`${API_BASE_URL}/verify-order/${orderID}`);
          const data = await response.json();
          console.log('Order verification:', data);
          Alert.alert(
            '❌ Payment Failed',
            `Error: ${error.getMessage()}\nOrder ID: ${orderID}\nStatus: ${data.order_status || 'Unknown'}`
          );
        } catch (error: any) {
          console.error('Verification error:', error);
          Alert.alert(
            '❌ Payment Failed',
            `Error: ${error.getMessage() || 'Unknown'}\nOrder ID: ${orderID}\nVerification failed`
          );
        }
      },
    });

    if (Platform.OS === 'android') {
      await CFPaymentGatewayService.doUPIPayment(payment);
      console.log('UPI Intent payment initiated');
    } else {
      await CFPaymentGatewayService.doPayment(payment);
      console.log('Web Checkout payment initiated');
    }
  } catch (e: any) {
    console.error('Cashfree SDK error:', e);
    Alert.alert('⚠️ Payment Error', e.message || 'An unknown error occurred');
  }
};