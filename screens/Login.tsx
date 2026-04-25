// Login.tsx
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

// Define types

type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Otp: { phone: string };
};

type LoginScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Login'
>;

// Props

type Props = {
  navigation: LoginScreenNavigationProp;
};

const Login: React.FC<Props> = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const isValidPhone = phone.length === 10 && /^[0-9]+$/.test(phone);

  const handleSendOtp = async () => {
    try {
      const response = await fetch('https://svaadya-backend.onrender.com/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();

      if (data.success) {
        navigation.navigate('Otp', { phone });
      } else {
        Alert.alert('Error', data.message || 'Failed to send OTP');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error('OTP Error:', error);
    }
  };

  return (
    <ImageBackground
      source={require('../assets/Bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={Platform.OS === 'ios' ? 20 : 80}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Image source={require('../assets/Logo.png')} style={styles.Logo} />

          <View style={styles.inputContainer}>
            <View style={styles.phoneRow}>
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>+91</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="Phone Number"
                placeholderTextColor="#A25C5C"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={10}
              />
            </View>

            <Text style={styles.termsText}>
              By continuing, you accept our{' '}
              <Text style={styles.termsLink}>Terms & Conditions</Text>
            </Text>

            <TouchableOpacity
              style={[styles.otpButton, { opacity: isValidPhone ? 1 : 0.5 }]}
              disabled={!isValidPhone}
              onPress={handleSendOtp}
            >
              <Text style={styles.otpButtonText}>Send OTP</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </ImageBackground>
  );
};

export default Login;


const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop:'20%',
    padding: 20,
  },
  container: {
    alignItems: 'center',
  },
  Logo: {
    width: '90%',
    height: '50%',
    resizeMode: 'contain',
    marginBottom: 40,
  },
  LoginText: {
    fontSize: 34,
    fontFamily: 'Poppins-Bold',
    color: '#FF0000',
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 1,
    textShadowRadius: 2,
  },
  inputContainer: {
    width: '100%',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  codeBox: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5EEDC',
    borderColor: '#D62828',
    borderWidth: 1,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    paddingHorizontal: 15,
  },
  codeText: {
    fontSize: 16,
    color: '#D62828',
    fontFamily: 'Poppins-Medium',
  },
  phoneInput: {
    height: 50,
    flex: 1,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderColor: '#D62828',
    paddingHorizontal: 10,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    fontFamily: 'Poppins-Regular',
    paddingVertical: 0,
    color: '#D62828',
    fontSize: 15,
    fontWeight: '600',
  },
  termsText: {
    fontSize: 12,
    color: '#444',
    fontFamily: 'Poppins-Regular',
    marginBottom: 10,
    textAlign:'center'
  },
  termsLink: {
    color: '#D62828',
    fontFamily: 'Poppins-Medium',
  },
  otpButton: {
    backgroundColor: '#FF0000',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  otpButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  registerText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    color: '#444',
    fontFamily: 'Poppins-Regular',
  },
  registerLink: {
    color: '#D62828',
    fontFamily: 'Poppins-Medium',
  },
});
