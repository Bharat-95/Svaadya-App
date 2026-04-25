import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
  Platform,
  AccessibilityInfo,
} from 'react-native';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface Address {
  id: string;
  houseNo: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  label?: string;
  distance?: string;
  fullName: string;
  phone: string;
}

type RootStackParamList = {
  AddressSelector: { userId: string };
  AddAddress: { userId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'AddressSelector'>;

const AddressSelectorScreen: React.FC<Props> = ({ navigation, route }) => {
  const userId = route.params?.userId;
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [search, setSearch] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editAddress, setEditAddress] = useState<Address | null>(null);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const res = await axios.get(`https://svaadya-backend.onrender.com/user/addresses/${userId}`);
      if (res.data.success) {
        setAddresses(res.data.addresses);
        if (res.data.addresses.length > 0) setSelectedId(res.data.addresses[0].id);
      }
    } catch (err) {
      console.error('Error fetching addresses', err);
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteAddress(id) },
      ]
    );
  };

  const deleteAddress = async (id: string) => {
    try {
      await axios.delete(`https://svaadya-backend.onrender.com/user/address/${id}`);
      fetchAddresses();
    } catch (err) {
      Alert.alert('Error', 'Failed to delete address.');
    }
  };

  const updateAddress = async () => {
    if (!editAddress) return;
    try {
      const res = await axios.put(`https://svaadya-backend.onrender.com/user/address/${editAddress.id}`, editAddress);
      if (res.data.success) {
        fetchAddresses();
        setEditModalVisible(false);
      } else {
        Alert.alert('Error', 'Failed to update address.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong while updating address.');
    }
  };

  const getAddressIcon = (label?: string) => {
    if (label?.toLowerCase().includes('home')) return '🏠';
    if (label?.toLowerCase().includes('work')) return '💼';
    return <Text>📍</Text>;
  };

  const getAddressLine = (item: Address) => {
    return `${item.houseNo}, ${item.area}, ${item.city}, ${item.state}, ${item.pincode}`;
  };

  const filteredAddresses = addresses.filter((addr) =>
    getAddressLine(addr).toLowerCase().includes(search.toLowerCase()) ||
    addr.fullName.toLowerCase().includes(search.toLowerCase()) ||
    addr.phone.includes(search)
  );

  return (
    <ScrollView style={styles.container} accessible accessibilityElementsHidden={false} importantForAccessibility="yes">
      <Text style={styles.header}>Enter your area or apartment name</Text>

      <TextInput
        placeholder="Try JP Nagar, Siri Gardenia, etc."
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
      />

      <TouchableOpacity
        style={styles.optionRow}
        onPress={() => navigation.navigate('AddAddress', { userId })}
      >
        <Text style={styles.optionIcon}>➕</Text>
        <Text style={styles.optionText}>Add new address</Text>
      </TouchableOpacity>

      <Text style={styles.subHeader}>SAVED ADDRESSES</Text>

      {filteredAddresses.map((item) => (
        <View key={item.id} style={styles.addressCard} accessible>
          <View style={styles.row}>
            <Text style={styles.icon}>{getAddressIcon(item.label)}</Text>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => { setEditAddress(item); setEditModalVisible(true); }}>
              <Text style={styles.label}>{item.fullName || 'Other'} - {item.phone}</Text>
              <Text style={styles.addressText}>{getAddressLine(item)}</Text>
              {item.id === selectedId && (
                <Text style={styles.currentBadge}>CURRENT ADDRESS</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => confirmDelete(item.id)}>
              <Icon name="delete" size={20} color="#D62828" accessibilityLabel="Delete address" />
            </TouchableOpacity>
          </View>
        </View>
      ))}

{editAddress && (
  <Modal visible={editModalVisible} animationType="slide" transparent>
    <View style={styles.modalContainer} accessible accessibilityViewIsModal accessibilityLabel="Edit address modal">
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Edit Address</Text>
        <TextInput style={styles.input} placeholder="Full Name" value={editAddress.fullName} onChangeText={(text) => setEditAddress({ ...editAddress, fullName: text })} />
        <TextInput style={styles.input} placeholder="Phone" value={editAddress.phone} onChangeText={(text) => setEditAddress({ ...editAddress, phone: text })} />
        <TextInput style={styles.input} placeholder="House No" value={editAddress.houseNo} onChangeText={(text) => setEditAddress({ ...editAddress, houseNo: text })} />
        <TextInput style={styles.input} placeholder="Area" value={editAddress.area} onChangeText={(text) => setEditAddress({ ...editAddress, area: text })} />
        <TextInput style={styles.input} placeholder="City" value={editAddress.city} onChangeText={(text) => setEditAddress({ ...editAddress, city: text })} />
        <TextInput style={styles.input} placeholder="State" value={editAddress.state} onChangeText={(text) => setEditAddress({ ...editAddress, state: text })} />
        <TextInput style={styles.input} placeholder="Pincode" value={editAddress.pincode} onChangeText={(text) => setEditAddress({ ...editAddress, pincode: text })} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <TouchableOpacity onPress={() => setEditModalVisible(false)} style={[styles.saveButton, { backgroundColor: '#aaa' }]}>
            <Text style={styles.saveButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={updateAddress} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Update</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
)}
    </ScrollView>
  );
};

export default AddressSelectorScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F5EEDC',
  },
  header: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  optionIcon: {
    fontSize: 18,
    color: '#D62828',
    marginRight: 10,
  },
  optionText: {
    fontSize: 15,
    color: '#D62828',
    fontWeight: 'bold',
  },
  subHeader: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  addressCard: {
    padding: 12,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  icon: {
    fontSize: 16,
    marginRight: 6,
    marginTop: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  currentBadge: {
    fontSize: 12,
    color: '#03B28B',
    backgroundColor: '#D9FFF1',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 6,
    fontWeight: 'bold',
  },
  addressText: {
    fontSize: 13,
    color: '#555',
    marginTop: 4,
    lineHeight: 18,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    width: '90%',
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#D62828',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
