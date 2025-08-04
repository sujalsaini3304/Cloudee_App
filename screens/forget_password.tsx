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
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import useStore from '../store';
import usePingServer from '../helper/usePingServer';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';
import { SafeAreaView } from 'react-native-safe-area-context';

const Forget_Password = () => {
  const { setPing, hostAddress } = useStore();
  const navigation = useNavigation<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [formData, setFormData] = useState({ email: '' });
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

  const handleSubmit = () => {
    setIsLoading(true);
    if (formData.email === '') {
      setIsLoading(false);
      Alert.alert('Error', 'Enter your email id.');
      return;
    }

    const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (pattern.test(formData.email)) {
      axios
        .post(`${hostAddress}/api/send/email/password/reset`, {
          email: formData.email,
        })
        .then(res => {
          setIsLoading(false);
          if (res.data.flag === true) {
            navigation.navigate('forget_email_verify', {
              secret: res.data.code,
              email: res.data.data.email,
            });
          } else {
            Alert.alert('Error', 'User not found.');
          }
        })
        .catch(error => {
          setIsLoading(false);
          console.log(error);
          Alert.alert('Error', 'Something went wrong.');
        });
    } else {
      setIsLoading(false);
      Alert.alert('Error', 'Please enter valid email id.');
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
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
              <Text
                style={[
                  styles.headerText,
                  { color: '#2089dc', fontSize: 28, fontWeight: '600' },
                ]}
              >
                Forget Password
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

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isLoading || !isOnline}
                activeOpacity={0.7}
                style={[
                  styles.forgetButton,
                  { backgroundColor: isOnline ? '#1E88E5' : '#808080' },
                  isLoading && styles.disabledButton,
                ]}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.forgetButtonText}>Next</Text>
                )}
              </TouchableOpacity>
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
  forgetButton: {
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
  forgetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'sans-serif-medium',
    letterSpacing: 0.5,
  },
});

export default Forget_Password;
