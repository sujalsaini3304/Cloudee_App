import { StyleSheet, Text, View } from "react-native";
import React from "react";
import useStore from "../store";

const Footer = () => {
  const { developerEmail } = useStore();
  return (
    <View
      style={{
        flex: 1,
        marginTop: 80,
        justifyContent: "flex-end",
        backgroundColor:"#ffffff"
      }}
    >
      <Text style={{ textAlign: "center", fontSize: 16, color: "#2089dc" }}>
        v1.0.2
      </Text>
      <Text style={{ textAlign: "center", fontSize: 16, color: "#2089dc" }}>
        © copyright 2025-2050
      </Text>
      {developerEmail && (
        <Text style={{ textAlign: "center", fontSize: 16, color: "#2089dc" }}>
          {`📧 ${developerEmail}`}
        </Text>
      )}
    </View>
  );
};

export default Footer;

const styles = StyleSheet.create({});
