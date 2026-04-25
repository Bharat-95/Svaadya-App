import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

type RootStackParamList = {
  AddressSelector: { userId: string };
  MyAccount: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'MyAccount'>;

const MyAccount: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [userId, setUserId] = useState('');

  const fetchUser = async () => {
    try {
      const savedPhone = await AsyncStorage.getItem('userToken');
      if (!savedPhone) return;

      setPhone(savedPhone);

      const res = await axios.get(`https://svaadya-backend.onrender.com/user/${savedPhone}`);
      const user = res.data?.user;
      if (user) {
        setFullName(user.fullName);
        setProfilePic(user.photoUrl || '');
        setUserId(user.id);
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userId');
      await AsyncStorage.removeItem('fullName');
      await AsyncStorage.removeItem('profilePic');
  
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' as any }],
      });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };
  

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <Image
          source={{ uri: profilePic }}
          style={styles.avatar}
        />
        <View>
          <Text style={styles.name}>{fullName || 'Guest User'}</Text>
          <Text style={styles.phone}>+91 {phone || 'N/A'}</Text>
        </View>
      </View>

      <View style={styles.optionsList}>
        <Option label="My Orders" />
        <Option label="Saved Addresses" onPress={() => navigation.navigate('AddressSelector', { userId })} />
        <Option label="Settings" />
        <Option label="Payments & Refunds" />
        <Option label="Help Center" />
        <Option label="Terms & Conditions" />
        <Option label="Logout" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
};

type OptionProps = {
  label: string;
  onPress?: () => void;
};

const Option: React.FC<OptionProps> = ({ label, onPress }) => (
  <TouchableOpacity style={styles.option} onPress={onPress}>
    <Text style={styles.optionText}>{label}</Text>
  </TouchableOpacity>
);

export default MyAccount;

const styles = StyleSheet.create({
  container: { backgroundColor: '#F5EEDC', flex: 1 },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
    backgroundColor: '#eee',
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
    color: '#333',
  },
  phone: { fontSize: 14, color: '#777' },
  optionsList: { marginTop: 10, },
  option: {
    paddingVertical: 15,
    paddingHorizontal: '20%',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    fontFamily: 'Poppins-SemiBold',
  },
  optionText: { fontSize: 17 },
});
