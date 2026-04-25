import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

type OrderStatusParams = {
  orderId: string;
  estimatedTime: string;
  deliveryAddress: string;
  savings: number;
  itemCount: number;
};

type RootStackParamList = {
  OrderStatusScreen: OrderStatusParams;
};

type OrderStatusRouteProp = RouteProp<RootStackParamList, 'OrderStatusScreen'>;

const OrderStatusScreen: React.FC = () => {
  const route = useRoute<OrderStatusRouteProp>();
  const { orderId, estimatedTime, deliveryAddress, savings, itemCount } = route.params;


  const orderStatuses = [
    { label: 'Order Placed', completed: true },
    { label: 'Preparing', completed: true },
    { label: 'Out for Delivery', completed: false },
    { label: 'Delivered', completed: false },
  ];

    function alert(arg0: string) {
        throw new Error('Function not implemented.');
    }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order #{orderId}</Text>
        <Text style={styles.headerSubtitle}>
          Estimated Delivery: {estimatedTime || 'N/A'}
        </Text>
      </View>

      {/* Order Status Progress */}
      <View style={styles.statusContainer}>
        <Text style={styles.sectionTitle}>Order Status</Text>
        <View style={styles.stepper}>
          {orderStatuses.map((status, index) => (
            <View key={status.label} style={styles.step}>
              <View
                style={[
                  styles.stepCircle,
                  status.completed ? styles.stepCircleCompleted : styles.stepCirclePending,
                ]}
              >
                <Icon
                  name={status.completed ? 'check-circle' : 'radio-button-unchecked'}
                  size={24}
                  color={status.completed ? '#218838' : '#999'}
                />
              </View>
              <Text style={styles.stepLabel}>{status.label}</Text>
              {index < orderStatuses.length - 1 && (
                <View
                  style={[
                    styles.stepConnector,
                    status.completed ? styles.stepConnectorCompleted : styles.stepConnectorPending,
                  ]}
                />
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Order Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.sectionTitle}>Order Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Items Ordered</Text>
          <Text style={styles.detailValue}>{itemCount || 0} item(s)</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Savings</Text>
          <Text style={[styles.detailValue, styles.savings]}>
            ₹{(savings || 0).toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Delivery Address</Text>
          <Text style={styles.detailValue}>{deliveryAddress || 'Not provided'}</Text>
        </View>
      </View>

      {/* Action Button */}
      <TouchableOpacity
        accessibilityLabel="Track order status"
        style={styles.trackButton}
        onPress={() => {
          // In a real app, this could trigger a refresh or navigate to a tracking screen
          alert('Tracking order... (Placeholder action)');
        }}
      >
        <Text style={styles.trackButtonText}>Track Order</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statusContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  step: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  stepCircleCompleted: {
    backgroundColor: '#E6F4EA',
  },
  stepCirclePending: {
    backgroundColor: '#F5F5F5',
  },
  stepLabel: {
    fontSize: 12,
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  stepConnector: {
    position: 'absolute',
    top: 14,
    left: '50%',
    width: '100%',
    height: 2,
    backgroundColor: '#999',
  },
  stepConnectorCompleted: {
    backgroundColor: '#218838',
  },
  stepConnectorPending: {
    backgroundColor: '#DDD',
  },
  detailsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  savings: {
    color: '#218838',
  },
  trackButton: {
    backgroundColor: '#D62828',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  trackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default OrderStatusScreen;