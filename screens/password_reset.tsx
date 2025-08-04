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
import { useRoute, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import useStore from '../store';
import usePingServer from '../helper/usePingServer';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';

const Password_Reset = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { email } = route.params ;

  const [formData, setFormData] = useState({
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
    const showSubscription = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handlePasswordReset = () => {
    Keyboard.dismiss();
    setIsLoading(true);

    if (!formData.password || !formData.confirmPassword) {
      setIsLoading(false);
      Alert.alert('Fields Required', 'Please fill in all fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setIsLoading(false);
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    axios
      .post(`${hostAddress}/api/update/password`, {
        email,
        password: formData.password,
      })
      .then(res => {
        setIsLoading(false);
        Alert.alert(
          res.data.flag ? 'Success' : 'Failed',
          res.data.flag
            ? 'Password updated successfully.'
            : 'Password not updated.',
        );
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'index' as never }],
          });
        }, 1500);
      })
      .catch(err => {
        setIsLoading(false);
        if (err.response?.status === 400 || err.response?.status === 404) {
          Alert.alert('Error', err.response.data.detail);
        } else {
          Alert.alert('Unexpected Error', 'Something went wrong.');
        }
        console.error(err);
        setTimeout(
          () =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'index' as never }],
            }),
          1500,
        );
      });
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={{ height: 700 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.logoContainer}>
              <Image
                source={require('../public/cloudStorageIcon.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <View style={styles.formContainer}>
              <Text
                style={[
                  styles.headerText,
                  { color: '#2089dc', fontSize: 28, fontWeight: '600' },
                ]}
              >
                Reset Password
              </Text>

              {/* Password Field */}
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
                >
                  <View style={styles.visibilityToggle}>
                    <Text style={styles.visibilityText}>
                      {passwordVisible ? 'HIDE' : 'SHOW'}
                    </Text>
                  </View>
                </TouchableNativeFeedback>
              </View>

              {/* Confirm Password Field */}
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
                >
                  <View style={styles.visibilityToggle}>
                    <Text style={styles.visibilityText}>
                      {confirmPasswordVisible ? 'HIDE' : 'SHOW'}
                    </Text>
                  </View>
                </TouchableNativeFeedback>
              </View>

              {/* Reset Button */}
              <TouchableOpacity
                onPress={handlePasswordReset}
                disabled={isLoading || !isOnline}
                activeOpacity={0.7}
                style={[
                  styles.passwordResetButton,
                  { backgroundColor: isOnline ? '#1E88E5' : '#808080' },
                  isLoading && styles.disabledButton,
                ]}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.passwordResetButtonText}>
                    Reset Password
                  </Text>
                )}
              </TouchableOpacity>

              {/* Go to login */}
              <View
                style={[
                  styles.footer,
                  { marginBottom: isKeyboardVisible ? 220 : 0 },
                ]}
              >
                <Text style={styles.footerText}>Go to login page? </Text>
                <TouchableNativeFeedback
                  onPress={() =>
                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'login' as never }],
                    })
                  }
                >
                  <View>
                    <Text style={styles.footerLink}>Log in</Text>
                  </View>
                </TouchableNativeFeedback>
              </View>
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
  },
  visibilityToggle: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  visibilityText: {
    color: '#1E88E5',
    fontSize: 14,
  },
  passwordResetButton: {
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
  passwordResetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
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
  },
  footerLink: {
    color: '#1E88E5',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Password_Reset;
