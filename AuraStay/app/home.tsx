import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// Attempt to require react-native-qrcode-svg. If it's not installed (or typings missing),
// fall back to a tiny placeholder component so the app still runs.
let QRCode: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  QRCode = require('react-native-qrcode-svg').default;
} catch (e) {
  // Fallback placeholder component
  QRCode = ({ value, size }: { value: string; size?: number }) => (
    <View style={{ width: size || 120, height: size || 120, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eee', borderRadius: 8 }}>
      <Text numberOfLines={3} style={{ textAlign: 'center', padding: 6 }}>
        {String(value)}
      </Text>
    </View>
  );
}

type Booking = {
  hotelName: string;
  qrCode: string;
  roomType: string;
  roomNumber: string | number;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: string;
  status: string;
};

function subscribeToBooking(bookingId: string, onUpdate: (booking: Booking) => void) {
  const fakeBooking: Booking = {
    hotelName: 'AuraStay Hotel',
    qrCode: bookingId,
    roomType: 'Standard Room',
    roomNumber: '101',
    checkIn: '2026-01-01',
    checkOut: '2026-01-02',
    guests: 2,
    totalPrice: '$199',
    status: 'Confirmed',
  };

  const timeout = setTimeout(() => onUpdate(fakeBooking), 500);
  return () => clearTimeout(timeout);
}

export default function BookingConfirmed() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) return;
    const unsubscribe = subscribeToBooking(bookingId, (b) => {
      setBooking(b);
      setLoading(false);
    });
    return unsubscribe;
  }, [bookingId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Booking not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.successIcon}>
        <Ionicons name="checkmark-circle" size={64} color="#28a745" />
      </View>
      <Text style={styles.title}>Booking Confirmed!</Text>
      <Text style={styles.subtitle}>{booking.hotelName}</Text>

      <View style={styles.qrBox}>
        <QRCode value={booking.qrCode} size={180} />
        <Text style={styles.qrCaption}>
          Show this at check-in — it also unlocks food & room service ordering
        </Text>
      </View>

      <View style={styles.detailsCard}>
        <DetailRow label="Room" value={`${booking.roomType} · #${booking.roomNumber}`} />
        <DetailRow label="Check-in" value={booking.checkIn} />
        <DetailRow label="Check-out" value={booking.checkOut} />
        <DetailRow label="Guests" value={String(booking.guests)} />
        <DetailRow label="Total" value={booking.totalPrice} />
        <DetailRow label="Status" value={booking.status} />
      </View>

      <TouchableOpacity style={styles.doneButton} onPress={() => router.replace('/home')}>
        <Text style={styles.doneButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa', alignItems: 'center', padding: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  successIcon: { marginTop: 20, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#1f1f1f' },
  subtitle: { fontSize: 14, color: '#8b8b8b', marginTop: 4, marginBottom: 20 },
  qrBox: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  qrCaption: { fontSize: 12, color: '#8b8b8b', marginTop: 14, textAlign: 'center' },
  detailsCard: { backgroundColor: 'white', borderRadius: 16, padding: 18, width: '100%' },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: { fontSize: 13, color: '#8b8b8b' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#1f1f1f' },
  doneButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  doneButtonText: { color: 'white', fontSize: 15, fontWeight: '700' },
});