import {
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React from 'react';
// import { Divider } from "react-native-paper";
import useStore from '../store';

const Header = () => {
  const { setPing, ping } = useStore();
  return (
    <>
      <View
        style={{
          // borderWidth:1,
          backgroundColor:"#ffffff",
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: 10,
          alignItems: 'center',
          marginTop: 4,
        }}
      >
        <Image
          source={require('../public/cloudStorageIcon.png')}
          style={{ height: 80, width: 80 }}
        />
        <View>
          <Text style={{ fontWeight: 600, fontSize: 18, color: '#2089dc' }}>
            Cloud Storage Solution
          </Text>
        </View>
      </View>
      {/* <Divider style={{ marginTop: 4 }} /> */}
    </>
  );
};

export default Header;

const styles = StyleSheet.create({});
