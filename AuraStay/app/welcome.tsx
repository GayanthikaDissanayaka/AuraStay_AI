import { router } from "expo-router";
import React, { useEffect } from "react";
import { Image, StatusBar, StyleSheet, View } from "react-native";

export default function WelcomeScreen() {

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/landing");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>

      <StatusBar hidden />

      {/* Starting Page Image */}
      <Image
        source={require("../assets/images/Startingpage.png")}
        style={styles.logo}
        resizeMode="cover"
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  background: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },

  logo: {
    width: "100%",
    height: "100%",
  },

});