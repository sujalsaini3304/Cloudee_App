import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableNativeFeedback,
  Alert,
  Keyboard,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import useStore from '../store';
import { useNavigation, useRoute } from '@react-navigation/native';
import usePingServer from '../helper/usePingServer';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';

const EmailVerification = () => {
  const [code, setCode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef([]);
  const { hostAddress, setPing } = useStore();
  const navigation = useNavigation();
  const route = useRoute();
  const { name, email, password, secret } = route.params;
  const verificationCodeRef = useRef(secret);
  const [isOnline, setIsOnline] = useState(false);

  usePingServer(hostAddress, isOnline, setPing);

  useEffect(() => {
    checkNetworkOnce().then(setIsOnline);
    const unsubscribe = subscribeToNetworkChanges(setIsOnline);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleChangeText = (text, index) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);
    if (text && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = () => {
    Keyboard.dismiss();
    setLoading(true);
    const verificationCode = code.join('');

    if (verificationCode.length !== 4) {
      setLoading(false);
      Alert.alert('Error', 'Please enter the complete verification code.');
      return;
    }

    if (
      verificationCode.trim() === String(verificationCodeRef.current).trim()
    ) {
      axios
        .post(`${hostAddress}/api/create/user`, {
          name,
          email,
          password,
        })
        .then(res => {
          setLoading(false);
          Alert.alert(
            'Success',
            'Email is verified and user created successfully in database.'
          );
          setTimeout(() => {
            navigation.reset({
              index: 0,
              routes: [{ name: 'login' as never }],
            });
          }, 1500);
        })
        .catch(error => {
          setLoading(false);
          if (error.response?.status === 409) {
            Alert.alert('Error', 'Email already exists.');
            setTimeout(() => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'login' as never }],
              });
            }, 1500);
          } else {
            console.log(error);
            Alert.alert('Error', 'Something went wrong.');
            setTimeout(() => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'login' as never }],
              });
            }, 1500);
          }
        });
    } else {
      Alert.alert('Failed', 'Email verification failed.');
      setLoading(false);
    }
  };

  const handleResendCode = () => {
    if (resendTimer > 0) return;

    axios
      .post(`${hostAddress}/api/send/confirmation/email`, {
        email,
      })
      .then(res => {
        setResendTimer(30);
        verificationCodeRef.current = res.data.code;
        Alert.alert(
          'Code Sent',
          'A new verification code has been sent to your email.'
        );
      })
      .catch(error => {
        setResendTimer(30);
        Alert.alert('Something went wrong.');
        console.error(error);
      });
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: '#ffffff' }}>
        <View style={[styles.container, { paddingTop: 80 }]}>
          <Text style={styles.title}>Email Verification</Text>
          <Text style={styles.subtitle}>
            Enter the 4-digit code sent to {'\n'}
            <Text style={styles.emailText}>{email}</Text>
          </Text>

          <View style={styles.codeContainer}>
            {code.map((digit, index) => (
              <TextInput
                key={index}
                ref={ref => (inputRefs.current[index] = ref)}
                style={styles.codeInput}
                keyboardType="numeric"
                maxLength={1}
                value={digit}
                onChangeText={text => handleChangeText(text, index)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && !digit && index > 0) {
                    inputRefs.current[index - 1]?.focus();
                  }
                }}
                selectTextOnFocus
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={handleVerify}
            disabled={loading || !isOnline}
            activeOpacity={0.7}
            style={[
              styles.button,
              { backgroundColor: isOnline ? '#1E88E5' : '#808080' },
              loading && styles.disabledButton,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.buttonText}>VERIFY</Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>
              Didn't receive a code?{' '}
              <Text
                style={[
                  styles.resendLink,
                  resendTimer > 0 && styles.disabledResend,
                ]}
                onPress={handleResendCode}
              >
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
              </Text>
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#2089dc',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
  },
  emailText: {
    fontWeight: '600',
    color: '#212121',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  codeInput: {
    width: 60,
    height: 60,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 24,
    backgroundColor: '#FAFAFA',
  },
  button: {
    backgroundColor: '#1E88E5',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 24,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#BBDEFB',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  resendContainer: {
    marginTop: 32,
    alignItems: 'center',
  },
  resendText: {
    color: '#757575',
    fontSize: 14,
  },
  resendLink: {
    color: '#1E88E5',
    fontWeight: '600',
  },
  disabledResend: {
    color: '#BDBDBD',
  },
});

export default EmailVerification;

