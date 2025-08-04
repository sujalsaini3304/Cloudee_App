import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import ImageViewing from 'react-native-image-viewing';
import axios from 'axios';
import useStore from '../store';
import { Dimensions, useWindowDimensions } from 'react-native';

const PAGE_LIMIT = 10;

const GalleryList = ({
  email,
  refresh,
  setRefresh,
  selectedItemList,
  setSelectedItemList,
  isOnline,
  setIsOnline,
}) => {
  const { hostAddress } = useStore();
  const [data, setData] = useState([]);
  const [visible, setIsVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const { width: screenWidth } = useWindowDimensions();

  const IMAGE_WIDTH = 160;
  const MIN_COLUMNS = 2;

  const getNumColumns = () => {
    const possibleColumns = Math.floor(screenWidth / IMAGE_WIDTH);
    return Math.max(possibleColumns, MIN_COLUMNS);
  };

  const imageList = useMemo(
    () => data.map(item => ({ uri: item.url })),
    [data],
  );

  const fetchData = async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    const formData = new FormData();
    formData.append('email', email);
    formData.append('page', String(page));
    formData.append('limit', String(PAGE_LIMIT));

    try {
      const response = await axios.post(
        `${hostAddress}/api/get/data`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      const newData = response.data?.data || [];

      setData(prev => {
        const ids = new Set(prev.map(item => item._id));
        const filtered = newData.filter(item => !ids.has(item._id));
        return [...prev, ...filtered];
      });

      setPage(prev => prev + 1);
      if (newData.length < PAGE_LIMIT) {
        setHasMore(false);
      }
    } catch (err) {
      console.log('Gallery fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isOnline]);

  useEffect(() => {
    if (refresh) {
      setData([]); // reset images list
      setPage(1);
      setHasMore(true);

      const refetch = async () => {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('page', '1');
        formData.append('limit', String(PAGE_LIMIT));

        try {
          const response = await axios.post(
            `${hostAddress}/api/get/data`,
            formData,
            {
              headers: { 'Content-Type': 'multipart/form-data' },
            },
          );

          const newData = response.data?.data || [];

          // Ensure only fresh data is used
          setData([...newData]);

          if (newData.length < PAGE_LIMIT) {
            setHasMore(false);
          }
          setPage(2); // next page
        } catch (err) {
          console.log('Refetch error:', err.message);
        } finally {
          setRefresh(false);
        }
      };

      //  Wait for state to clear before fetching
      setTimeout(refetch, 10);
    }
  }, [refresh]);

  const renderItem = ({ item, index }) => {
    const isSelected = selectedItemList.some(
      selected => selected.public_id === item.public_id,
    );

    const handlePress = () => {
      if (selectedItemList.length !== 0 && isSelected) {
        setSelectedItemList(prev =>
          prev.filter(s => s.public_id !== item.public_id),
        );
      }

      if (selectedItemList.length === 0) {
        setSelectedIndex(index);
        setIsVisible(true);
      }
    };

    const handleLongPress = () => {
      setSelectedItemList(prev => [
        ...prev,
        {
          public_id: item.public_id,
          _id: item._id,
          url: item.url,
        },
      ]);
    };

    return (
      <View key={item._id} style={{ position: 'relative' }}>
        <Pressable onPress={handlePress} onLongPress={handleLongPress}>
          <View>
            <Image
              source={{ uri: item.url }}
              style={{
                width: (screenWidth - 40) / getNumColumns(), // responsive width
                height: 180,
                backgroundColor: '#f5f5f5',
              }}
              resizeMode="cover"
            />
            <Text
              style={{ fontSize: 14, marginBottom: 6, textAlign: 'center' }}
            >
              {item.created_at}
            </Text>
          </View>

          {isSelected && (
            <Image
              source={require('../public/check-box.jpg')}
              style={{
                position: 'absolute',
                right: 4,
                top: 4,
                height: 32,
                width: 32,
              }}
              resizeMode="cover"
            />
          )}
        </Pressable>
      </View>
    );
  };

  return (
    <>
      {data.length != 0 && isOnline && (
        <FlatList
          data={data}
          keyExtractor={item => item._id}
          renderItem={renderItem}
          numColumns={getNumColumns()}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            paddingHorizontal: 10,
            marginBottom: 20,
          }}
          contentContainerStyle={{ paddingBottom: 110 }}
          onEndReached={fetchData}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && hasMore ? (
              <ActivityIndicator
                size="small"
                color="#2089dc"
                style={{ margin: 10 }}
              />
            ) : null
          }
        />
      )}

      <ImageViewing
        images={imageList}
        imageIndex={selectedIndex}
        visible={visible}
        onRequestClose={() => setIsVisible(false)}
      />

      {data.length === 0 && isOnline && (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View>
            <Image
              source={require('../public/bird.png')}
              style={{ height: 160, width: 160 }}
            />
            <Text style={{ fontSize: 22, color: '#808080' }}>
              Nothing to show
            </Text>
          </View>
        </View>
      )}
      {!isOnline && (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View>
            <Image
              source={require('../public/no-internet.png')}
              style={{ height: 160, width: 160 }}
            />
            <Text style={{ fontSize: 22, color: '#808080' }}>
              No Connection
            </Text>
          </View>
        </View>
      )}
    </>
  );
};

export default GalleryList;
