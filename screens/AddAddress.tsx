import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Geolocation from 'react-native-geolocation-service';

type RootStackParamList = {
  Home: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const AddAddress: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [houseNo, setHouseNo] = useState('');
  const [floor, setFloor] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  const requestPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      const auth = await Geolocation.requestAuthorization('whenInUse');
      return auth === 'granted';
    }
  };

  const fetchCurrentLocation = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Location permission is required.');
      return;
    }

    Geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=AIzaSyCcO1v8IBFD3vLnDLBh7SR_hCkP7qD9isI`
          );
          const data = await response.json();
          const components = data.results?.[0]?.address_components || [];

          const get = (type: string[]) =>
            components.find((c: any) =>
              type.some(t => c.types.includes(t))
            )?.long_name || '';

          setHouseNo(get(['street_number', 'premise', 'subpremise']));
          setArea(get(['sublocality', 'neighborhood', 'route']));
          setCity(get(['locality', 'administrative_area_level_2']));
          setState(get(['administrative_area_level_1']));
          setPincode(get(['postal_code']));
        } catch (err) {
          console.error('Reverse geocoding failed:', err);
          Alert.alert('Error', 'Failed to get address from location.');
        }
      },
      err => {
        console.error('Location error:', err);
        Alert.alert('Error', 'Failed to fetch location.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handleSave = async () => {
    if (![fullName, phone, houseNo, area, city, state, pincode].every(Boolean)) {
      Alert.alert('Missing Fields', 'Please fill all required fields.');
      return;
    }
  
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return Alert.alert('Error', 'User ID not available');
  
      // Check for duplicates
      const res = await fetch(`https://svaadya-backend.onrender.com/user/addresses/${userId}`);
      const data = await res.json();
      if (data.success) {
        const duplicate = data.addresses.find(
          (a: any) =>
            a.houseNo === houseNo &&
            a.area === area &&
            a.city === city &&
            a.state === state &&
            a.pincode === pincode
        );
        if (duplicate) {
          Alert.alert('Duplicate', 'This address already exists.');
          return;
        }
      }
  
      const address = {
        userId,
        fullName,
        phone,
        houseNo,
        floor,
        area,
        landmark,
        city,
        state,
        pincode,
      };
  
      const saveRes = await fetch('https://svaadya-backend.onrender.com/save-address', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(address),
      });
  
      const saveData = await saveRes.json();
      if (saveData.success) {
        Alert.alert('Success', 'Address saved successfully.');
        navigation.navigate('Home');
      } else {
        Alert.alert('Error', saveData.message || 'Failed to save address.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong.');
    }
  };
  
  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.scrollContainer}
      enableOnAndroid
      keyboardShouldPersistTaps="handled"
      extraScrollHeight={Platform.OS === 'ios' ? 20 : 80}
      showsVerticalScrollIndicator={false}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Add New Address</Text>

        <TouchableOpacity onPress={fetchCurrentLocation} style={styles.locationBtn}>
          <Text style={styles.locationText}>📍 Use Current Location</Text>
        </TouchableOpacity>

        <TextInput placeholder="Full Name" style={styles.input} value={fullName} onChangeText={setFullName} placeholderTextColor='#FF0000' />
        <TextInput placeholder="Phone Number" style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor='#FF0000' />
        <TextInput placeholder="House No" style={styles.input} value={houseNo} onChangeText={setHouseNo} placeholderTextColor='#FF0000' />
        <TextInput placeholder="Floor (optional)" style={styles.input} value={floor} onChangeText={setFloor} placeholderTextColor='#888888' />
        <TextInput placeholder="Area" style={styles.input} value={area} onChangeText={setArea} placeholderTextColor='#FF0000' />
        <TextInput placeholder="Landmark (optional)" style={styles.input} value={landmark} onChangeText={setLandmark} placeholderTextColor='#888888'/>
        <TextInput placeholder="City" style={styles.input} value={city} onChangeText={setCity} placeholderTextColor='#FF0000' />
        <TextInput placeholder="State" style={styles.input} value={state} onChangeText={setState} placeholderTextColor='#FF0000' />
        <TextInput placeholder="Pincode" style={styles.input} value={pincode} onChangeText={setPincode} keyboardType="number-pad" placeholderTextColor='#FF0000' />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Address</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAwareScrollView>
  );
};

export default AddAddress;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    backgroundColor: '#F5EEDC',
    flexGrow: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    fontFamily: 'Poppins-SemiBold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontFamily: 'Poppins-Regular',
  },
  saveButton: {
    backgroundColor: '#D62828',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F5EEDC',
  },
  locationBtn: {
    marginBottom: 20,
    backgroundColor: '#fff3f3',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D62828',
    alignItems: 'center',
  },
  locationText: {
    color: '#D62828',
    fontWeight: '600',
  },
});