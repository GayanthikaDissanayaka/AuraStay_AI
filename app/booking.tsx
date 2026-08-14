import { useRouter, type Href } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// ---------- Route config ----------
// Adjust these to match your actual file paths under /app.
// e.g. if your bottom-tab files live at app/(tabs)/chat.tsx, use '/chat' etc.
// Typing each value as Href means router.push(ROUTES.menu) works without
// an 'as any' cast, even with Expo Router's typed routes enabled.
const ROUTES: Record<
  'home' | 'chat' | 'menu' | 'services' | 'profile' | 'compareHotels',
  Href
> = {
  home: '/',
  chat: '/chat',
  menu: '/menu',
  services: '/services',
  profile: '/profile',
  compareHotels: '/compare',
};

// ---------- Types ----------
interface BookingForm {
  checkIn: string;
  checkOut: string;
  guests: string;
  roomType: string;
}

// ---------- Main Component ----------
const HotelBookingScreen: React.FC = () => {
  const router = useRouter();

  // ---------- State ----------
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [form, setForm] = useState<BookingForm>({
    checkIn: '2026-07-25',
    checkOut: '2026-07-28',
    guests: '2',
    roomType: 'deluxe',
  });
  // Three checkboxes for "Why Book With Us"
  const [checks, setChecks] = useState<boolean[]>([true, true, true]);
  const [activeNav, setActiveNav] = useState<string>('Home');

  // ---------- Handlers ----------
  const toggleBooking = () => {
    setIsBookingOpen(!isBookingOpen);
  };

  const handleConfirmBooking = () => {
    const guestLabel =
      form.guests === '1' ? '1 Adult' : `${form.guests} Adults`;
    const roomLabel =
      form.roomType.charAt(0).toUpperCase() + form.roomType.slice(1);
    Alert.alert(
      'Booking Confirmed!',
      `${roomLabel} · ${guestLabel} · ${form.checkIn} → ${form.checkOut}`,
      [
        {
          text: 'OK',
          onPress: () => {
            setIsBookingOpen(false);
            // Optional: send the user to a confirmation screen instead of
            // just closing the panel. Uncomment and adjust the path/params:
            // router.push({
            //   pathname: '/booking/confirmation',
            //   params: { ...form },
            // });
          },
        },
      ]
    );
  };

  const toggleCheck = (index: number) => {
    const newChecks = [...checks];
    newChecks[index] = !newChecks[index];
    setChecks(newChecks);
  };

  const handleBack = () => {
    router.back();
  };

  const handleCompareHotels = () => {
    router.push(ROUTES.compareHotels);
  };

  const handleNavPress = (label: string) => {
    setActiveNav(label);
    switch (label) {
      case 'Home':
        router.push(ROUTES.home);
        break;
      case 'Chat':
        router.push(ROUTES.chat);
        break;
      case 'Menu':
        router.push(ROUTES.menu);
        break;
      case 'Services':
        router.push(ROUTES.services);
        break;
      case 'Profile':
        router.push(ROUTES.profile);
        break;
    }
  };

  // ---------- Helpers for form updates ----------
  const updateForm = (key: keyof BookingForm, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  // ---------- Render ----------
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backText}>← Back to Hotels</Text>
        </TouchableOpacity>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>⭐ 4.8</Text>
        </View>
      </View>

      {/* Hotel Info */}
      <Text style={styles.hotelTitle}>AuraStay Grand Hotel</Text>
      <View style={styles.addressRow}>
        <Text style={styles.address}>📍 123 Ocean Drive, Miami Beach, FL</Text>
      </View>
      <Text style={styles.description}>
        A luxurious beachfront hotel offering stunning ocean views, world-class
        amenities, and unforgettable experiences for every guest.
      </Text>

      {/* Section Tabs */}
      <View style={styles.tabRow}>
        <Text style={[styles.tab, styles.activeTab]}>Amenities</Text>
        <Text style={styles.tab}>Facilities</Text>
        <Text style={styles.tab}>About</Text>
      </View>

      {/* Amenities Grid */}
      <View style={styles.amenitiesGrid}>
        <View style={styles.amenityItem}>
          <Text style={styles.amenityIcon}>📶</Text>
          <Text style={styles.amenityLabel}>Free Wi-Fi</Text>
        </View>
        <View style={styles.amenityItem}>
          <Text style={styles.amenityIcon}>🧖</Text>
          <Text style={styles.amenityLabel}>Spa & Wellness</Text>
        </View>
        <View style={styles.amenityItem}>
          <Text style={styles.amenityIcon}>🅿️</Text>
          <Text style={styles.amenityLabel}>Valet Parking</Text>
        </View>
        <View style={styles.amenityItem}>
          <Text style={styles.amenityIcon}>🛎️</Text>
          <Text style={styles.amenityLabel}>24/7 Room Service</Text>
        </View>
        <View style={[styles.amenityItem, styles.fullWidth]}>
          <Text style={styles.amenityIcon}>🏖️</Text>
          <Text style={styles.amenityLabel}>Beachfront Access</Text>
        </View>
      </View>

      {/* Price & Rooms */}
      <View style={styles.infoRow}>
        <View>
          <Text style={styles.infoLabel}>Price Range</Text>
          <Text style={styles.priceValue}>$180 – $600 <Text style={styles.pricePerNight}>per night</Text></Text>
        </View>
        <View style={styles.roomsBlock}>
          <Text style={styles.infoLabel}>Available Rooms</Text>
          <Text style={styles.roomsValue}>35</Text>
        </View>
      </View>

      {/* Rating */}
      <View style={styles.ratingRow}>
        <Text style={styles.stars}>⭐⭐⭐⭐½</Text>
        <Text style={styles.ratingNumber}>4.8/5</Text>
        <Text style={styles.ratingCount}>(2,341 reviews)</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.primaryButton} onPress={toggleBooking}>
          <Text style={styles.primaryButtonText}>
            {isBookingOpen ? '✕ Close Booking' : '📅 Book This Hotel'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleCompareHotels}>
          <Text style={styles.secondaryButtonText}>📊 Compare Hotels</Text>
        </TouchableOpacity>
      </View>

      {/* Booking Panel (conditional) */}
      {isBookingOpen && (
        <View style={styles.bookingPanel}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Check-in</Text>
            <TextInput
              style={styles.input}
              value={form.checkIn}
              onChangeText={text => updateForm('checkIn', text)}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Check-out</Text>
            <TextInput
              style={styles.input}
              value={form.checkOut}
              onChangeText={text => updateForm('checkOut', text)}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={styles.row}>
            <View style={[styles.formGroup, styles.half]}>
              <Text style={styles.formLabel}>Guests</Text>
              <TextInput
                style={styles.input}
                value={form.guests}
                onChangeText={text => updateForm('guests', text)}
                keyboardType="number-pad"
              />
            </View>
            <View style={[styles.formGroup, styles.half]}>
              <Text style={styles.formLabel}>Room Type</Text>
              <TextInput
                style={styles.input}
                value={form.roomType}
                onChangeText={text => updateForm('roomType', text)}
                placeholder="e.g., deluxe"
              />
            </View>
          </View>
          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmBooking}>
            <Text style={styles.confirmButtonText}>✅ Confirm Booking</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Why Book With Us */}
      <View style={styles.whyBookContainer}>
        <Text style={styles.whyTitle}>Why Book With Us?</Text>
        {['Best Price Guarantee', 'Free Cancellation', '24/7 Customer Support'].map((label, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.whyItem}
            onPress={() => toggleCheck(idx)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkBox, checks[idx] && styles.checkedBox]}>
              {checks[idx] && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={styles.whyLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {['Home', 'Chat', 'Menu', 'Services', 'Profile'].map(label => (
          <TouchableOpacity
            key={label}
            style={styles.navItem}
            onPress={() => handleNavPress(label)}
          >
            <Text style={[styles.navIcon, activeNav === label && styles.activeNavIcon]}>
              {label === 'Home' && '🏠'}
              {label === 'Chat' && '💬'}
              {label === 'Menu' && '☰'}
              {label === 'Services' && '🛎️'}
              {label === 'Profile' && '👤'}
            </Text>
            <Text style={[styles.navLabel, activeNav === label && styles.activeNavLabel]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f8',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 6,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  ratingBadge: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 40,
  },
  ratingText: {
    fontWeight: '700',
    fontSize: 14,
    color: '#0f172a',
  },
  hotelTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  address: {
    fontSize: 14,
    color: '#64748b',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 20,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9edf2',
    paddingBottom: 12,
    marginBottom: 20,
  },
  tab: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  activeTab: {
    color: '#0f172a',
    borderBottomWidth: 3,
    borderBottomColor: '#0f172a',
    paddingBottom: 12,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: 10,
  },
  fullWidth: {
    width: '100%',
  },
  amenityIcon: {
    fontSize: 16,
    marginRight: 10,
    width: 20,
  },
  amenityLabel: {
    fontSize: 14,
    color: '#1e293b',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  pricePerNight: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748b',
  },
  roomsBlock: {
    alignItems: 'flex-end',
  },
  roomsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  stars: {
    fontSize: 18,
    color: '#fbbf24',
    marginRight: 8,
  },
  ratingNumber: {
    fontWeight: '600',
    fontSize: 16,
    color: '#0f172a',
    marginRight: 6,
  },
  ratingCount: {
    fontSize: 14,
    color: '#94a3b8',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    borderRadius: 60,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    borderRadius: 60,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 16,
  },
  bookingPanel: {
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dce1e8',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  confirmButton: {
    backgroundColor: '#0f172a',
    paddingVertical: 16,
    borderRadius: 60,
    alignItems: 'center',
    marginTop: 4,
  },
  confirmButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 17,
  },
  whyBookContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
  },
  whyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  whyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: '#ffffff',
  },
  checkedBox: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  checkMark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  whyLabel: {
    fontSize: 14,
    color: '#1e293b',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e9edf2',
    marginTop: 4,
  },
  navItem: {
    alignItems: 'center',
    gap: 2,
  },
  navIcon: {
    fontSize: 20,
    color: '#94a3b8',
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94a3b8',
  },
  activeNavIcon: {
    color: '#0f172a',
  },
  activeNavLabel: {
    color: '#0f172a',
  },
});

export default HotelBookingScreen;

// ---------------------------------------------------------------------
// LOGIN SCREEN HOOKUP (paste into your existing Login screen)
// ---------------------------------------------------------------------
// import { useRouter } from 'expo-router';
// const router = useRouter();
//
// <TouchableOpacity onPress={() => router.push('/booking')}>
//   <Text>Continue as Guest</Text>
// </TouchableOpacity>
//
// Replace '/booking' with wherever this file actually lives under /app,
// e.g. app/booking.tsx -> '/booking', app/(tabs)/booking.tsx -> '/booking'
// (tabs groups don't appear in the URL), app/hotel/[id].tsx -> `/hotel/${id}`.