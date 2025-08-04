import GalleryList from '../components/GalleryList.tsx';
import SecondaryHeader from '../components/SecondaryHeader.tsx';
import useStore from '../store.js';
import axios from 'axios';
import RNFS from 'react-native-fs';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import EncryptedStorage from 'react-native-encrypted-storage';
import React, { useEffect, useState } from 'react';
import useImageCompressor from '../helper/useImageCompressor.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  checkNetworkOnce,
  subscribeToNetworkChanges,
} from '../helper/checkNetworkConnectivity.tsx';
import usePingServer from '../helper/usePingServer.tsx';

const Home = () => {
  const { compressImage } = useImageCompressor();
  const insets = useSafeAreaInsets();
  const { userEmail, setIsLogin, setPing, isLogin, setUserEmail, hostAddress } =
    useStore();
  const [refresh, setRefresh] = useState(false);
  const [selectedItemList, setSelectedItemList] = useState<any[]>([]);
  const [isDeleteButtonPressed, setIsDeleteButtonPressed] = useState(false);
  const [uploadIndicator, setUploadIndicator] = useState(false);
  const navigation = useNavigation();
  const [isDownloadButtonPressed, setIsDownloadButtonPressed] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const downloadArrayOfImages = async (imageUrls: string[]) => {
    let successCount = 0;
    let failCount = 0;

    for (const imageUrl of imageUrls) {
      try {
        // Generate unique filename with timestamp
        const timestamp = Date.now();
        const ext = imageUrl.split('.').pop()?.split(/\#|\?/)[0] || 'jpg';
        const fileName = `IMG_${timestamp}.${ext}`;
        const filePath = `${RNFS.PicturesDirectoryPath}/${fileName}`;

        // Start download
        const result = await RNFS.downloadFile({
          fromUrl: imageUrl,
          toFile: filePath,
        }).promise;

        if (result.statusCode === 200) {
          await CameraRoll.saveAsset(filePath, {
            type: 'photo',
            album: 'Download',
          });
          successCount++;
        } else {
          const exists = await RNFS.exists(filePath);
          if (exists) await RNFS.unlink(filePath);
          failCount++;
        }

        // Add a small delay to ensure unique timestamps
        await new Promise(res => setTimeout(res, 300));
      } catch (err) {
        console.error(`Error downloading ${imageUrl}:`, err);
        failCount++;
      } finally {
        setIsDownloadButtonPressed(false);
      }
    }

    Alert.alert(
      'Download Complete',
      `Downloaded: ${successCount}\nFailed: ${failCount}`,
    );
  };

  const handleDelete = () => {
    setIsDeleteButtonPressed(true);
    axios
      .post(`${hostAddress}/api/delete/asset`, selectedItemList, {
        headers: { 'Content-Type': 'application/json' },
      })
      .then(res => {
        console.log('Deleted:', res.data);
        setSelectedItemList([]);
        setRefresh(true);
        setIsDeleteButtonPressed(false);
      })
      .catch(err => {
        setIsDeleteButtonPressed(false);
        console.error('Delete failed', err);
      });
  };

  // Multiple upload using axios without compress
  const handleMultipleUpload = async () => {
    const result = await launchImageLibrary({
      selectionLimit: 0, // Allow multiple images
      mediaType: 'photo',
    });

    if (result.didCancel || !result.assets || result.assets.length === 0)
      return;

    const formData = new FormData();

    // Append the email field
    formData.append('email', userEmail);

    // Append all selected images
    result.assets.forEach((asset, index) => {
      if (asset.uri && asset.fileName && asset.type) {
        formData.append('files', {
          uri: asset.uri,
          name: asset.fileName,
          type: asset.type,
        });
      }
    });

    setUploadIndicator(true);

    axios
      .post(`${hostAddress}/multiple/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then(res => {
        console.log(res.data);
        setRefresh(true);
        setUploadIndicator(false);
      })
      .catch(err => {
        console.log(err.response?.data || err.message);
        Alert.alert('An error occurred during upload.');
        setUploadIndicator(false);
      });
  };

  // Single upload
  const handleUpload = async () => {
    const result = await launchImageLibrary({
      // selectionLimit: 0,
      mediaType: 'photo',
      includeBase64: true,
    });

    if (result.didCancel || !result.assets || !result.assets[0].base64) return;

    const asset: Asset = result.assets[0];

    setUploadIndicator(true);
    axios
      .post(
        `${hostAddress}/base64/image/upload`,
        {
          email: userEmail,
          filename: asset.fileName,
          image_base64: asset.base64,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      )
      .then(res => {
        console.log(res.data);
        setRefresh(true);
        setUploadIndicator(false);
      })
      .catch(err => {
        console.log(err.response?.data || err.message);
        Alert.alert('An error occurred during upload.');
        setUploadIndicator(false);
      });
  };

  // Using this method from v1.0.1 codebase = 2
  // Multiple upload using axios with compress
  const handleMultipleUploadWithCompress = async () => {
    const result = await launchImageLibrary({
      selectionLimit: 0,
      mediaType: 'photo',
    });

    if (result.didCancel || !result.assets || result.assets.length === 0)
      return;

    const formData = new FormData();
    formData.append('email', userEmail);

    setUploadIndicator(true);

    try {
      for (const asset of result.assets) {
        if (asset.uri && asset.fileName && asset.type) {
          const compressedUri = await compressImage(asset.uri);
          formData.append('files', {
            uri: compressedUri,
            name: asset.fileName,
            type: asset.type,
          } as any);
        }
      }

      const response = await axios.post(
        `${hostAddress}/multiple/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      console.log(response.data);
      setRefresh(true);
    } catch (err) {
      console.log('Upload failed:', err.response?.data || err.message);
      Alert.alert('An error occurred during upload.');
    } finally {
      setUploadIndicator(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloadButtonPressed(true);
    const imageUrls: string[] = selectedItemList
      .filter(item => item?.url)
      .map(item => item.url);

    downloadArrayOfImages(imageUrls);
  };

  const shortEmail = (email: string) => {
    if (!email) return '';
    const localPart = email.split('@')[0];
    return localPart.length > 19 ? localPart.slice(0, 19) + '...' : localPart;
  };

  const handleInOut = () => {
    setIsLoading(true);
    if (isLogin) {
      Alert.alert('Are you sure?', 'Do you really want to logout?', [
        {
          text: 'Cancel',
          onPress: () => {
            console.log('Cancelled');
            setIsLoading(false);
          },
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: async () => {
            await EncryptedStorage.removeItem('email');
            await EncryptedStorage.removeItem('password');
            await EncryptedStorage.removeItem('username');
            setUserEmail(null);
            setIsLogin(false);
            setIsLoading(false);
            navigation.reset({
              index: 0,
              routes: [{ name: 'index' as never }],
            });
          },
        },
      ]);
    } else {
      setIsLoading(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'login' as never }],
      });
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView
        style={{ flex: 1 , backgroundColor:"#ffffff"}}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <SecondaryHeader />
        {uploadIndicator && (
          <View
            style={[styles.headerRow, { justifyContent: 'center', height: 30 }]}
          >
            <View
              style={[
                styles.progressContainer,
                { justifyContent: 'center', gap: 8, flexDirection: 'row' },
              ]}
            >
              <ActivityIndicator size="small" color="#2089dc" />
              <Text style={{ fontSize: 18, color: '#2089dc' }}>
                Uploading...
              </Text>
            </View>
          </View>
        )}

        {selectedItemList.length === 0 && (
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.navigate('account_info' as never)}
              disabled={!isOnline}
            >
              <Text style={{ color: isOnline ? '#2089dc' : '#808080' }}>
                ID : {shortEmail(userEmail)}
              </Text>
            </Pressable>

            {!isLoading ? (
              <Pressable
                disabled={!isOnline}
                onPress={handleInOut}
                style={[
                  styles.logoutButton,
                  { backgroundColor: isOnline ? '#4faaefff' : '#808080' },
                ]}
              >
                <Text style={{ textAlign: 'center', color: '#fff' }}>
                  {isLogin ? 'Logout' : 'Login'}
                </Text>
              </Pressable>
            ) : (
              <View
                style={{
                  height: 32,
                  width: 120,
                  justifyContent: 'center',
                }}
              >
                <ActivityIndicator size="small" color="#2089dc" />
              </View>
            )}
          </View>
        )}

        {selectedItemList.length !== 0 && (
          <View style={styles.selectedActions}>
            {!isDeleteButtonPressed ? (
              <Pressable
                disabled={!isOnline}
                style={[
                  styles.deleteButton,
                  { borderColor: isOnline ? 'red' : '#808080' },
                ]}
                onPress={handleDelete}
              >
                <Text
                  style={{ color: isOnline ? 'red' : '#808080', fontSize: 18 }}
                >
                  Delete
                </Text>
              </Pressable>
            ) : (
              <View style={{ height: 40, width: 180 }}>
                <View style={{ alignSelf: 'center' }}>
                  <ActivityIndicator size="large" color="#f70f17ff" />
                </View>
              </View>
            )}

            {!isDownloadButtonPressed ? (
              <Pressable
                disabled={!isOnline}
                style={[
                  styles.downloadButton,
                  { backgroundColor: isOnline ? '#79DB0D' : '#808080' },
                ]}
                onPress={handleDownload}
              >
                <Text style={{ color: '#fff', fontSize: 18 }}>Download</Text>
              </Pressable>
            ) : (
              <View style={{ height: 40, width: 180 }}>
                <View style={{ alignSelf: 'center' }}>
                  <ActivityIndicator size="large" color="#79DB0D" />
                </View>
              </View>
            )}
          </View>
        )}

        <GalleryList
          email={userEmail}
          refresh={refresh}
          setRefresh={setRefresh}
          selectedItemList={selectedItemList}
          setSelectedItemList={setSelectedItemList}
          isOnline={isOnline}
          setIsOnline={setIsOnline}
        />

        {isLogin && (
          <Pressable
            onPress={
              // handleUpload
              // handleMultipleUpload
              handleMultipleUploadWithCompress
            }
            style={[
              styles.floatingButton,
              {
                bottom: insets.bottom + 30,
                backgroundColor:
                  uploadIndicator || !isOnline ? '#808080' : '#2089dc',
                shadowColor:
                  uploadIndicator || !isOnline ? '#808080' : '#2089dc',
              },
            ]}
            disabled={uploadIndicator || !isOnline}
          >
            <Image
              source={require('../public/add.png')}
              style={{ height: 48, width: 48 }}
            />
          </Pressable>
        )}
      </SafeAreaView>
    </>
  );
};

export default Home;

const styles = StyleSheet.create({
  headerRow: {
    height: 60,
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    alignItems: 'center',
    flexDirection: 'row',
  },
  logoutButton: {
    height: 32,
    width: 120,
    justifyContent: 'center',
  },
  selectedActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 20,
    marginBottom: 20,
  },
  deleteButton: {
    height: 40,
    width: 180,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadButton: {
    height: 40,
    width: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingButton: {
    height: 64,
    width: 64,
    borderRadius: 32,
    right: 24,
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  progressContainer: { alignItems: 'center' },
});
