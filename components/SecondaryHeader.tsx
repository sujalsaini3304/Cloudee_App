import useStore from "../store.js";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Divider } from "react-native-paper";

const SecondaryHeader = () => {
  const { userEmail, setPing, ping } = useStore();
  return (
    <>
      <View
        style={{
          backgroundColor:"#ffffff",
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 10,
          alignItems: "center",
          marginTop: 4,
          // gap:20
        }}
      >
        <Image
          source={require("../public/cloudStorageIcon.png")}
          style={{ height: 80, width: 80 }}
        />
        <View style={{ borderWidth: 0 }}>
          <Text style={{ fontWeight: 600, fontSize: 18, color: "#2089dc" }}>
            Cloud Storage Solution
          </Text>
        </View>
      </View>
      {/* <Divider style={{ marginTop: 4 }} /> */}
    </>
  );
};

export default SecondaryHeader;

const styles = StyleSheet.create({});
