import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Header from '../components/Header';
import { Divider } from 'react-native-paper';
import axios from 'axios';
import EncryptedStorage from 'react-native-encrypted-storage';
import useStore from '../store';
import { useNavigation } from '@react-navigation/native';
import usePingServer from '../helper/usePingServer';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity';
import { SafeAreaView } from 'react-native-safe-area-context';

const AccountInfo = () => {
  const {
    setPing,
    hostAddress,
    developerEmail,
    userEmail,
    isLogin,
    setUserEmail,
    setIsLogin,
  } = useStore();
  const [data, setData] = useState(null);
  const [showDeletionIndicator, setShowDeletionIndicator] = useState(false);
  const navigation = useNavigation();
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
    if (isOnline) {
      const formData = new FormData();
      formData.append('email', userEmail);

      axios
        .post(`${hostAddress}/api/get/data`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
        .then(res => {
          setData(res.data.user_detail);
        })
        .catch(err => {
          console.log('Error', err);
        });
    }
  }, [isOnline]);

  const handleAccountDeletion = () => {
    setShowDeletionIndicator(true);
    if (isLogin) {
      Alert.alert(
        'Are you sure?',
        'Do you really want to delete account?',
        [
          {
            text: 'Cancel',
            onPress: () => {
              console.log('Cancelled');
              setShowDeletionIndicator(false);
            },
            style: 'cancel',
          },
          {
            text: 'Yes',
            onPress: async () => {
              try {
                await axios.post(`${hostAddress}/api/delete/user`, {
                  email: userEmail,
                });

                Alert.alert('Success', 'Account deleted successfully.');

                await EncryptedStorage.removeItem('email');
                await EncryptedStorage.removeItem('password');
                await EncryptedStorage.removeItem('username');

                setUserEmail(null);
                setIsLogin(false);
                setShowDeletionIndicator(false);

                navigation.reset({
                  index: 0,
                  routes: [{ name: 'index' }],
                });
              } catch (err) {
                setShowDeletionIndicator(false);
                if (err.response?.status === 404) {
                  Alert.alert('Error', 'User not found.');
                } else {
                  Alert.alert('Error', 'Something went wrong.');
                  console.log(err);
                }
              }
            },
          },
        ],
        { cancelable: true },
      );
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={styles.safeViewArea} edges={['top', 'left', 'right']}>
        <Header />
        <View style={{ height: 40, paddingTop: 6, paddingHorizontal: 10 }}>
          <Text
            style={{
              fontSize: 20,
              color: '#2089dc',
              textAlign: 'center',
            }}
          >
            Account Information
          </Text>

          {data ? (
            <View>
              <Text
                style={styles.infoText}
              >{`Username : ${data.username}`}</Text>
              <Divider />
              <Text style={styles.infoText}>{`Email : ${data.email}`}</Text>
              <Divider />
              <Text style={styles.infoText}>
                {`Member Since : ${data.created_at}`}
              </Text>
              <Divider />

              {!showDeletionIndicator && (
                <Pressable
                  disabled={!isOnline}
                  onPress={handleAccountDeletion}
                  style={[
                    styles.deleteButton,
                    { backgroundColor: isOnline ? '#f84848ff' : '#808080' },
                  ]}
                >
                  <Text style={{ textAlign: 'center', color: '#fff' }}>
                    Delete Account
                  </Text>
                </Pressable>
              )}

              {showDeletionIndicator && (
                <View style={{ marginTop: 20, alignSelf: 'center' }}>
                  <ActivityIndicator color="#f84848ff" size="large" />
                </View>
              )}

              {developerEmail && (
                <View>
                  <Text style={styles.supportText}>
                    For any query and support :
                  </Text>
                  <Text
                    style={styles.emailSupportText}
                  >{`CEO of Cloudee : Sujal Kumar Saini`}</Text>
                  <Text
                    style={styles.emailSupportText}
                  >{`📧 ${developerEmail}`}</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={{ flex: 1, marginTop: 45 }}>
              <ActivityIndicator color="#2089dc" size="large" />
            </View>
          )}
        </View>
      </SafeAreaView>
    </>
  );
};

export default AccountInfo;

const styles = StyleSheet.create({
  safeViewArea: {
    marginHorizontal: 4,
    flex: 1,
    backgroundColor: '#ffffff',
  },
  infoText: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 16,
    textAlign: 'left',
    color: '#2089dc',
  },
  deleteButton: {
    height: 40,
    marginTop: 20,
    alignSelf: 'center',
    width: 140,
    justifyContent: 'center',
    borderRadius: 4,
  },
  supportText: {
    marginTop: 60,
    marginBottom: 10,
    fontSize: 20,
    textAlign: 'center',
    color: '#2089dc',
  },
  emailSupportText: {
    marginBottom: 10,
    fontSize: 16,
    textAlign: 'center',
    color: '#2089dc',
  },
});

