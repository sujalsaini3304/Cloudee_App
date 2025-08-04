import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import { useNavigation } from '@react-navigation/native';
import Footer from '../components/Footer';
import useStore from '../store';
import axios from 'axios';
import EncryptedStorage from 'react-native-encrypted-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  openSettings,
} from 'react-native-permissions';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';
import usePingServer from '../helper/usePingServer';

const Index = () => {
  const { setDeveloperEmail, hostAddress, setPing, setUserEmail, setIsLogin } =
    useStore();
  const [isOnline, setIsOnline] = useState(false);
  const navigation = useNavigation();

  usePingServer(hostAddress, isOnline, setPing);
  
  useEffect(() => {
    // One-time check
    checkNetworkOnce().then(setIsOnline);
    // Real-time subscription
    const unsubscribe = subscribeToNetworkChanges(setIsOnline);
    return () => {
      unsubscribe(); // Clean up on unmount
    };
  }, []);

  let permissionRequestCount = 0;

  const getPermissionKey = () => {
    if (Platform.OS === 'android') {
      return Platform.Version >= 33
        ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
    }
    return PERMISSIONS.IOS.PHOTO_LIBRARY;
  };

  const askMediaPermission = async (): Promise<boolean> => {
    const permission = getPermissionKey();
    const status = await check(permission);

    if (status === RESULTS.GRANTED) {
      return true;
    }

    if (
      (status === RESULTS.DENIED || status === RESULTS.LIMITED) &&
      permissionRequestCount < 2
    ) {
      permissionRequestCount++;
      const newStatus = await request(permission);
      if (newStatus === RESULTS.GRANTED) {
        return true;
      }
    }

    if (status === RESULTS.BLOCKED || permissionRequestCount >= 2) {
      Alert.alert(
        'Permission Needed',
        'You have denied the permission or the request limit has been reached. Please go to Settings and allow it manually.',
        [
          { text: 'Open Settings', onPress: () => openSettings() },
          { text: 'Dismiss', style: 'cancel' },
        ],
        { cancelable: false },
      );
      return false;
    }

    return false;
  };

  useEffect(() => {
    axios
      .get(`${hostAddress}/api/get/developer/detail`)
      .then(res => {
        setDeveloperEmail(res.data.developer_detail.email);
      })
      .catch(e => {
        console.log('Error', e);
      });
  }, []);

  const fetchStoredData = async () => {
    const email = await EncryptedStorage.getItem('email');
    const username = await EncryptedStorage.getItem('username');
    if (email && username) {
      setUserEmail(email);
      setIsLogin(true);
      navigation.reset({
        index: 0,
        routes: [{ name: 'home' as never }],
      });
    }
  };

  useEffect(() => {
    fetchStoredData();
  }, []);

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={{ flex: 1 , backgroundColor:"#ffffff" }} edges={['top', 'left', 'right']}>
        <ScrollView>
          <Header />
          <View style={{ paddingHorizontal: 8, marginTop: 10 }}>
            <Text
              style={{
                fontSize: 48,
                marginBottom: 6,
                fontWeight: 600,
                color: '#2089dc',
              }}
            >
              Welcome to the Cloudee
            </Text>
            <Text
              style={{
                paddingLeft: 2,
                fontSize: 20,
                fontWeight: 200,
                color: '#2089dc',
              }}
            >
              "Moments fade. Memories don’t."
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: 60,
              paddingHorizontal: 24,
            }}
          >
            {[
              {
                label: 'Safe',
                icon: require('../public/secureIcon1.png'),
                size: 70,
              },
              {
                label: 'Trusted',
                icon: require('../public/trust.png'),
                size: 90,
              },
              {
                label: 'XStorage',
                icon: require('../public/databases.png'),
                size: 70,
              },
            ].map((item, index) => (
              <View key={index} style={{ alignItems: 'center' }}>
                <View style={styles.iconWrapper}>
                  <Image
                    source={item.icon}
                    style={{
                      width: item.size,
                      height: item.size,
                      resizeMode: 'contain',
                    }}
                  />
                </View>
                <Text style={styles.label}>{item.label}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={async () => {
              const granted = await askMediaPermission();
              if (granted) {
                navigation.navigate('login' as never);
              }
            }}
            disabled={!isOnline}
          >
            <View
              style={{
                height: 60,
                width: 280,
                justifyContent: 'center',
                marginTop: 60,
                alignSelf: 'center',
                borderRadius: 180,
                backgroundColor: isOnline ? '#2089dc' : '#808080',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                elevation: isOnline ? 5 : 0,
                shadowColor: isOnline ? '#2089dc' : '#808080',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: '300',
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                Explore Now
              </Text>
              <Image
                source={require('../public/arrow.png')}
                style={{ height: 30, width: 30 }}
              />
            </View>
          </Pressable>
          <Footer />
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default Index;

const styles = StyleSheet.create({
  iconWrapper: {
    backgroundColor: '#ffffffff',
    borderRadius: 100,
    padding: 16,
    marginBottom: 8,
    elevation: 4,
    shadowColor: '#2089dc',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  label: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    color: '#2089dc',
    letterSpacing: 0.3,
  },
  box: {
    height: 90,
    width: 90,
    // borderWidth:0.4,
    boxShadow: '2px 2px 50px #2089dc',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
