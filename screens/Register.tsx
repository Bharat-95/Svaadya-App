import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ImageBackground,
  Platform,
} from 'react-native';
import * as ImagePicker from 'react-native-image-picker';
import {RouteProp, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from 'react-native-geolocation-service';

type RootStackParamList = {
  Register: {phone: string};
  Home: undefined;
};

type RegisterScreenRouteProp = RouteProp<RootStackParamList, 'Register'>;
type RegisterScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Register'
>;

type Props = {
  navigation: RegisterScreenNavigationProp;
};

const Register: React.FC<Props> = ({navigation}) => {
  const route = useRoute<RegisterScreenRouteProp>();
  const [loading, setLoading] = useState(false);
  const {phone} = route.params;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name.');
      return;
    }

    if (!photoUri) {
      Alert.alert('Error', 'Please choose a profile photo.');
      return;
    }

    setLoading(true); // Start loading

    const formData = new FormData();
    formData.append('phone', phone);
    formData.append('fullName', fullName);
    if (email) formData.append('email', email);
    formData.append('photo', {
      uri: photoUri,
      name: `profile_${phone}.jpg`,
      type: 'image/jpeg',
    } as any);

    try {
      const res = await fetch('https://svaadya-backend.onrender.com/register-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        const user = data.user;

        await AsyncStorage.setItem('userToken', user.phone);
        await AsyncStorage.setItem('userId', user.id);
        await AsyncStorage.setItem('fullName', user.fullName);
        await AsyncStorage.setItem('profilePic', user.photoUrl);

        Geolocation.getCurrentPosition(
          async pos => {
            const {latitude, longitude} = pos.coords;

            try {
              const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=AIzaSyCcO1v8IBFD3vLnDLBh7SR_hCkP7qD9isI`,
              );
              const geoData = await response.json();
              const result = geoData.results[0];
              const components = result?.address_components || [];

              const getComponent = (types: string[]) =>
                components.find((c: any) =>
                  types.some(t => c.types.includes(t)),
                )?.long_name || '';

              const address = {
                userId: user.id,
                fullName: user.fullName,
                phone: user.phone,
                houseNo:
                  getComponent(['street_number', 'premise', 'subpremise']) ||
                  'N/A',
                floor: 'Ground Floor',
                area:
                  getComponent(['sublocality', 'neighborhood', 'route']) ||
                  'N/A',
                landmark: '',
                city:
                  getComponent(['locality']) ||
                  getComponent(['administrative_area_level_2']) ||
                  'N/A',
                state: getComponent(['administrative_area_level_1']) || 'N/A',
                pincode: getComponent(['postal_code']) || '000000',
                latitude, // ✅ add these
                longitude,
              };

              console.log('📦 Address to be saved:', address);

              const saveRes = await fetch(
                'https://svaadya-backend.onrender.com/save-address',
                {
                  method: 'POST',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify(address),
                },
              );

              const saveData = await saveRes.json();
              console.log('✅ Save Address Response:', saveData);

              if (!saveData.success) {
                console.warn('⚠️ Address not saved:', saveData.message);
              }

              Alert.alert('Registered', 'Welcome to Svaadya!');
              navigation.replace('Home');
            } catch (err) {
              console.error('🌍 Geolocation or address save error:', err);
              Alert.alert(
                'Registered',
                'Location fetch failed. Profile created.',
              );
              navigation.replace('Home');
            }
          },
          error => {
            console.error('❌ Location error:', error);
            Alert.alert(
              'Registered',
              'Location not fetched, but registration done!',
            );
            navigation.replace('Home');
          },
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
        );
      } else {
        Alert.alert('Error', data.message || 'Registration failed');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setLoading(false); // Stop loading
    }
  };

  const handleImagePick = () => {
    Alert.alert(
      'Select Image',
      'Choose your profile picture',
      [
        {
          text: 'Take Photo',
          onPress: () => {
            ImagePicker.launchCamera(
              {mediaType: 'photo', quality: 0.5},
              response => {
                if (response.assets && response.assets.length > 0) {
                  setPhotoUri(response.assets[0].uri || null);
                }
              },
            );
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            ImagePicker.launchImageLibrary(
              {mediaType: 'photo', quality: 0.5},
              response => {
                if (response.assets && response.assets.length > 0) {
                  setPhotoUri(response.assets[0].uri || null);
                }
              },
            );
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      {cancelable: true},
    );
  };

  return (
    <ImageBackground source={require('../assets/Bg.png')} style={styles.bg}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={Platform.OS === 'ios' ? 20 : 80}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Text style={styles.title}>Complete your profile</Text>

          <TouchableOpacity
            style={styles.avatarButton}
            onPress={handleImagePick}>
            {photoUri ? (
              <Image source={{uri: photoUri}} style={styles.avatarPreview} />
            ) : (
              <Text style={styles.buttonText}>Upload Image</Text>
            )}
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#888"
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            style={styles.input}
            placeholder="Email (optional)"
            placeholderTextColor="#888"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}>
            <Text style={styles.buttonText}>
              {loading ? 'Loading...' : 'Finish Registration'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>
    </ImageBackground>
  );
};

export default Register;

const styles = StyleSheet.create({
  bg: {flex: 1},
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    color: '#D62828',
    fontFamily: 'Poppins-Bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignSelf: 'center',
    marginBottom: 10,
  },
  changePhotoText: {
    textAlign: 'center',
    color: '#D62828',
    fontFamily: 'Poppins-Medium',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D62828',
    borderRadius: 5,
    paddingHorizontal: 15,
    height: 45,
    marginBottom: 15,
    color: '#000',
    fontFamily: 'Poppins-Regular',
  },
  button: {
    backgroundColor: '#D62828',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  avatarButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D62828',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: 20,
    overflow: 'hidden',
  },

  avatarPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
    resizeMode: 'cover',
  },

  buttonText: {
    color: '#FFF',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Poppins-Medium',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: '20%',
    padding: 20,
  },
});
