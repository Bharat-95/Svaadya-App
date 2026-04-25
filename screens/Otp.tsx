import React, {useRef, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Alert,
  Platform,
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RouteProp, useRoute} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type RootStackParamList = {
  Otp: {phone: string};
  Register: {phone: string};
  Home: {user: any};
};

type OtpScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Otp'
>;
type OtpScreenRouteProp = RouteProp<RootStackParamList, 'Otp'>;

type Props = {
  navigation: OtpScreenNavigationProp;
};

const Otp: React.FC<Props> = ({navigation}) => {
  const length = 6;
  const [otp, setOtp] = useState(Array(length).fill(''));
  const inputs = useRef<Array<TextInput | null>>([]);
  const [isVerifying, setIsVerifying] = useState(false);

  const route = useRoute<OtpScreenRouteProp>();
  const {phone} = route.params;

  const verifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      Alert.alert('Incomplete OTP', 'Please enter the full 6-digit OTP');
      return;
    }

    setIsVerifying(true);

    try {
      const res = await fetch('https://svaadya-backend.onrender.com/auth/verify-otp', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({phone, code}),
      });

      const data = await res.json();

      if (data.success) {
        const userRes = await fetch(
          `https://svaadya-backend.onrender.com/user-role-check?phone=${phone}`,
        );
        const userData = await userRes.json();

        if (userData.exists) {
          await AsyncStorage.setItem('userToken', phone);
          navigation.reset({
  index: 0,
  routes: [{ name: 'Home', params: { user: userData.user } }],
});
        } else {
          navigation.replace('Register', {phone});
        }
      } else {
        Alert.alert('Error', data.message || 'Invalid OTP');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong!');
    } finally {
      setIsVerifying(false);
    }
  };

  const resendOtp = async () => {
    try {
      const response = await fetch('https://svaadya-backend.onrender.com/auth/send-otp', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({phone}),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('OTP Sent', 'A new OTP has been sent to your number.');
      } else {
        Alert.alert('Error', data.message || 'Failed to resend OTP');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not resend OTP. Please try again.');
    }
  };

  const handleChange = (text: string, index: number) => {
    if (text.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (key: string, index: number) => {
    if (key === 'Backspace' && otp[index] === '' && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <ImageBackground
      source={require('../assets/Bg.png')}
      style={styles.background}
      resizeMode="cover">
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={Platform.OS === 'ios' ? 20 : 80}>
        <View style={styles.container}>
          <Text style={styles.title}>Enter OTP</Text>
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={ref => {
                  inputs.current[index] = ref;
                }}
                style={styles.otpBox}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={text => handleChange(text, index)}
                onKeyPress={({nativeEvent}) =>
                  handleBackspace(nativeEvent.key, index)
                }
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.verifyButton}
            disabled={isVerifying}
            onPress={verifyOtp}>
            <Text style={styles.verifyButtonText}>
              {isVerifying ? 'Verifying...' : 'Verify OTP'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.resendText}>
            Didn’t receive code?{' '}
            <Text style={styles.resendLink} onPress={resendOtp}>
              Resend
            </Text>
          </Text>
        </View>
      </KeyboardAwareScrollView>
    </ImageBackground>
  );
};

export default Otp;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    color: '#D62828',
    fontFamily: 'Poppins-Bold',
    marginBottom: 30,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 30,
  },
  otpBox: {
    width: 45,
    height: 50,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#D62828',
    textAlign: 'center',
    fontSize: 18,
    fontFamily: 'Poppins-Medium',
    color: '#D62828',
  },
  verifyButton: {
    backgroundColor: '#D62828',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    width: '100%',
  },
  verifyButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  resendText: {
    marginTop: 20,
    fontSize: 14,
    color: '#444',
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
  },
  resendLink: {
    color: '#D62828',
    fontFamily: 'Poppins-Medium',
  },
});
