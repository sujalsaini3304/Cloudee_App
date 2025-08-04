import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableNativeFeedback,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import EncryptedStorage from 'react-native-encrypted-storage';
import useStore from '../store';
import axios from 'axios';
import usePingServer from '../helper/usePingServer';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';

const Login = () => {
  const navigation = useNavigation();
  const { hostAddress, setUserEmail, setIsLogin, setPing } = useStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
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
    const show = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const handleLogin = () => {
    Keyboard.dismiss();
    setIsLoading(true);
    if (!formData.email || !formData.password) {
      setIsLoading(false);
      Alert.alert('Fields Required', 'Please enter both email and password.');
      return;
    }

    axios
      .post(`${hostAddress}/api/verify/user`, {
        email: formData.email,
        password: formData.password,
      })
      .then(async res => {
        setIsLoading(false);
        if (res.data.verify) {
          await EncryptedStorage.setItem('email', res.data.data.email);
          await EncryptedStorage.setItem('username', res.data.data.username);
          await EncryptedStorage.setItem('password', res.data.data.password);

          setUserEmail(res.data.data.email);
          setIsLogin(true);
          navigation.reset({
            index: 0,
            routes: [{ name: 'home' as never }],
          });
        } else {
          Alert.alert('Login Failed', res.data.message || 'Password mismatch.');
        }
      })
      .catch(err => {
        setIsLoading(false);
        Alert.alert('Error', 'Something went wrong.');
        console.error(err);
      });
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right' ]}>
        <View style={{ height: 620 }}>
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
                Login
              </Text>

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

              <TouchableOpacity
                onPress={handleLogin}
                disabled={isLoading || !isOnline}
                activeOpacity={0.7}
                style={[
                  styles.loginButton,
                  { backgroundColor: isOnline ? '#1E88E5' : '#808080' },
                  isLoading && styles.disabledButton,
                ]}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>LOG IN</Text>
                )}
              </TouchableOpacity>

              <TouchableNativeFeedback
                onPress={() => navigation.navigate('forget_password' as never)}
                background={TouchableNativeFeedback.Ripple('#E0E0E0', true)}
              >
                <View style={styles.forgotPassword}>
                  <Text style={styles.forgotPasswordText}>
                    Forget password?
                  </Text>
                </View>
              </TouchableNativeFeedback>
            </View>

            <View
              style={[
                styles.footer,
                { marginBottom: isKeyboardVisible ? 140 : 0 },
              ]}
            >
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableNativeFeedback
                onPress={() => navigation.navigate('signup' as never)}
                background={TouchableNativeFeedback.Ripple('#E0E0E0', true)}
              >
                <View>
                  <Text style={styles.footerLink}>Sign up</Text>
                </View>
              </TouchableNativeFeedback>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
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
    fontWeight: '600',
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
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
  },
  visibilityToggle: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  visibilityText: {
    color: '#1E88E5',
    fontSize: 14,
  },
  loginButton: {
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
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: 16,
    padding: 8,
  },
  forgotPasswordText: {
    color: '#757575',
    fontSize: 14,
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
  },
  footerLink: {
    color: '#1E88E5',
    fontSize: 16,
  },
});

export default Login;
