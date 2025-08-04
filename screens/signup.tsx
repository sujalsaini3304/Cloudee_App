import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableNativeFeedback,
  StyleSheet,
  Alert,
  Keyboard,
  ActivityIndicator,
  Image,
  StatusBar,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import useStore from '../store';
import usePingServer from '../helper/usePingServer';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';

const Signup = () => {
  const navigation = useNavigation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const { hostAddress, setPing } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  usePingServer(hostAddress, isOnline, setPing);

  useEffect(() => {
    checkNetworkOnce().then(setIsOnline);
    const unsubscribe = subscribeToNetworkChanges(setIsOnline);
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSignup = () => {
    Keyboard.dismiss();
    setIsLoading(true);

    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      Alert.alert('Fields Required', 'Please fill in all fields');
      setIsLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setIsLoading(false);
      Alert.alert('Password Mismatch', 'Passwords do not match');
      return;
    }

    axios
      .post(`${hostAddress}/api/send/confirmation/email`, {
        email: formData.email,
      })
      .then(res => {
        setIsLoading(false);
        navigation.navigate('email_verify', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          secret: res.data.code,
        });
      })
      .catch(error => {
        setIsLoading(false);
        Alert.alert('Something went wrong.');
        console.error(error);
      });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <View style={{ height: 700 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../public/cloudStorageIcon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.formContainer}>
            <Text style={[styles.headerText, { color: '#2089dc' }]}>
              Sign Up
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#757575"
                value={formData.name}
                onChangeText={text =>
                  setFormData({ ...formData, name: text })
                }
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="#757575"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={text =>
                  setFormData({ ...formData, email: text })
                }
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#757575"
                secureTextEntry={!passwordVisible}
                value={formData.password}
                onChangeText={text =>
                  setFormData({ ...formData, password: text })
                }
              />
              <TouchableNativeFeedback
                onPress={() => setPasswordVisible(!passwordVisible)}
                background={TouchableNativeFeedback.Ripple('#E0E0E0', true)}
              >
                <View style={styles.visibilityToggle}>
                  <Text style={styles.visibilityText}>
                    {passwordVisible ? 'HIDE' : 'SHOW'}
                  </Text>
                </View>
              </TouchableNativeFeedback>
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                placeholderTextColor="#757575"
                secureTextEntry={!confirmPasswordVisible}
                value={formData.confirmPassword}
                onChangeText={text =>
                  setFormData({ ...formData, confirmPassword: text })
                }
              />
              <TouchableNativeFeedback
                onPress={() =>
                  setConfirmPasswordVisible(!confirmPasswordVisible)
                }
                background={TouchableNativeFeedback.Ripple('#E0E0E0', true)}
              >
                <View style={styles.visibilityToggle}>
                  <Text style={styles.visibilityText}>
                    {confirmPasswordVisible ? 'HIDE' : 'SHOW'}
                  </Text>
                </View>
              </TouchableNativeFeedback>
            </View>

            <TouchableOpacity
              onPress={handleSignup}
              disabled={isLoading || !isOnline}
              activeOpacity={0.7}
              style={[
                styles.signupButton,
                { backgroundColor: isOnline ? '#1E88E5' : '#808080' },
                isLoading && styles.disabledButton,
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.signupButtonText}>SIGN UP</Text>
              )}
            </TouchableOpacity>

            <View
              style={[
                styles.footer,
                { marginBottom: isKeyboardVisible ? 220 : null },
              ]}
            >
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('login' as never)}
                activeOpacity={0.7}
              >
                <Text style={styles.footerLink}>Log in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: 32,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  formContainer: {
    marginTop: 16,
  },
  headerText: {
    fontSize: 28,
    fontFamily: 'sans-serif-medium',
    color: '#212121',
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    elevation: 2,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#212121',
    fontFamily: 'sans-serif',
  },
  visibilityToggle: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  visibilityText: {
    color: '#1E88E5',
    fontSize: 14,
    fontFamily: 'sans-serif-medium',
  },
  signupButton: {
    backgroundColor: '#1E88E5',
    height: 48,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#BBDEFB',
  },
  signupButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'sans-serif-medium',
    letterSpacing: 0.5,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
    paddingVertical: 16,
  },
  footerText: {
    color: '#757575',
    fontSize: 16,
    fontFamily: 'sans-serif',
  },
  footerLink: {
    color: '#1E88E5',
    fontSize: 16,
    fontFamily: 'sans-serif-medium',
  },
});

export default Signup;
