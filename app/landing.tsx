import { router } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { height } = Dimensions.get("window");

export default function Index() {
  const [pressedCard, setPressedCard] = useState<string | null>(null);

  const handleGuestLogin = () => {
    router.push("/guest");
  };

  const handleBrowseHotels = () => {
    router.push("/browsehotel");
  };

  const handleAdminPanel = () => {
    router.push("/RegisterHotel");
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&h=1080&fit=crop",
      }}
      style={styles.container}
    >
      <View style={styles.overlay}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoSection}>
            <Text style={styles.logoIcon}>🏨</Text>
            <Text style={styles.mainTitle}>AuraStay AI</Text>
            <Text style={styles.tagline}>Contactless Hotel Experience</Text>
          </View>

          <View style={styles.cardsContainer}>
            <TouchableOpacity
              style={[
                styles.featureCard,
                pressedCard === "browse" && styles.featureCardPressed,
              ]}
              onPress={handleBrowseHotels}
              onPressIn={() => setPressedCard("browse")}
              onPressOut={() => setPressedCard(null)}
            >
              <Text style={styles.cardIcon}>🔍</Text>
              <Text style={styles.cardTitle}>Browse Hotels</Text>
              <Text style={styles.cardDescription}>
                Explore available hotels and resorts
              </Text>

              <View style={[styles.cardBtn, styles.browseBtn]}>
                <Text style={styles.cardBtnText}>Explore Hotels</Text>
                <Text style={styles.btnArrow}>→</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.featureCard,
                pressedCard === "guest" && styles.featureCardPressed,
              ]}
              onPress={handleGuestLogin}
              onPressIn={() => setPressedCard("guest")}
              onPressOut={() => setPressedCard(null)}
            >
              <Text style={styles.cardIcon}>👤</Text>
              <Text style={styles.cardTitle}>Guest Login</Text>
              <Text style={styles.cardDescription}>
                Access bookings and hotel services
              </Text>

              <View style={[styles.cardBtn, styles.guestBtn]}>
                <Text style={styles.cardBtnText}>Login as Guest</Text>
                <Text style={styles.btnArrow}>→</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.featureCard,
                pressedCard === "admin" && styles.featureCardPressed,
              ]}
              onPress={handleAdminPanel}
              onPressIn={() => setPressedCard("admin")}
              onPressOut={() => setPressedCard(null)}
            >
              <Text style={styles.cardIcon}>⚙️</Text>
              <Text style={styles.cardTitle}>Admin Panel</Text>
              <Text style={styles.cardDescription}>
                Register your hotel and manage operations
              </Text>

              <View style={[styles.cardBtn, styles.adminBtn]}>
                <Text style={styles.cardBtnText}>Register Hotel</Text>
                <Text style={styles.btnArrow}>→</Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(30,60,114,0.85)",
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 60,
    paddingHorizontal: 20,
    justifyContent: "center",
    minHeight: height,
  },
  logoSection: {
    alignItems: "center",
    marginBottom: 60,
  },
  logoIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 48,
    fontWeight: "700",
    color: "#fff",
  },
  tagline: {
    fontSize: 18,
    color: "#eee",
    marginTop: 10,
  },
  cardsContainer: {
    gap: 20,
  },
  featureCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    elevation: 10,
  },
  featureCardPressed: {
    transform: [{ scale: 0.97 }],
  },
  cardIcon: {
    fontSize: 56,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1e3c72",
    marginBottom: 15,
  },
  cardDescription: {
    textAlign: "center",
    color: "#666",
    marginBottom: 25,
  },
  cardBtn: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 40,
    alignItems: "center",
  },
  browseBtn: {
    backgroundColor: "#1e3c72",
  },
  guestBtn: {
    backgroundColor: "#667eea",
  },
  adminBtn: {
    backgroundColor: "#f59e0b",
  },
  cardBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  btnArrow: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 18,
  },
});