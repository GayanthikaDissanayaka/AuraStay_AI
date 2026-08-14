import { router, useLocalSearchParams } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../../firebase/firebase';

const { width } = Dimensions.get('window');

const auth = getAuth();

interface Hotel {
  id: string;
  name: string;
  location: string;
  city: string;
  country: string;
  description: string;
  minPrice: number;
  maxPrice: number;
  rating: number;
  totalRooms: number;
  availableRooms: number;
  amenities: string[];
  images: string[];
  image: string;
  phone: string;
  email: string;
  adminName: string;
  hotelType: string;
  category: string;
  currency: string;
}

export default function HotelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchHotelDetails();
    }
  }, [id]);

  const fetchHotelDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔍 Fetching hotel details for ID:', id);

      const hotelDoc = await getDoc(doc(db, 'hotels', id));

      if (!hotelDoc.exists()) {
        console.log('⚠️ Hotel not found');
        setError('Hotel not found');
        setLoading(false);
        return;
      }

      const data = hotelDoc.data();
      console.log('✅ Hotel details loaded:', data);

      const hotelData: Hotel = {
        id: hotelDoc.id,
        name: data.name || 'Unnamed Hotel',
        location: data.location || `${data.city || ''}, ${data.country || ''}`.trim() || 'Unknown location',
        city: data.city || '',
        country: data.country || '',
        description: data.description || 'No description available.',
        minPrice: data.minPrice || 0,
        maxPrice: data.maxPrice || 0,
        rating: data.rating || 0,
        totalRooms: data.totalRooms || 0,
        availableRooms: data.availableRooms || 0,
        amenities: data.amenities || [],
        images: data.images || [],
        image: data.image || (data.images && data.images.length > 0 ? data.images[0] : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500'),
        phone: data.phone || 'Not provided',
        email: data.email || 'Not provided',
        adminName: data.adminName || 'Admin',
        hotelType: data.hotelType || 'Standard',
        category: data.category || 'Mid-Range',
        currency: data.currency || 'LKR',
      };

      setHotel(hotelData);
    } catch (error: any) {
      console.error('❌ Error fetching hotel details:', error);
      setError(error.message || 'Failed to load hotel details.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      // Not logged in — send to login, remembering where they were headed
      router.push(`/login?redirect=/booking/${id}` as any);
      return;
    }

    // Logged in — go straight to booking
    router.push(`/booking/${id}` as any);
  };

  // --- Loading State ---
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading hotel details...</Text>
      </View>
    );
  }

  // --- Error State ---
  if (error || !hotel) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>❌ {error || 'Hotel not found'}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.errorBackButton}>
          <Text style={styles.errorBackButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- Main Render ---
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hotel Image */}
      <Image source={{ uri: hotel.image }} style={styles.hotelImage} />

      {/* Back Button */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backButtonIcon}>
        <Text style={styles.backButtonIconText}>←</Text>
      </TouchableOpacity>

      <View style={styles.contentContainer}>
        {/* Hotel Name & Rating */}
        <View style={styles.headerRow}>
          <Text style={styles.hotelName}>{hotel.name}</Text>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingBadgeText}>⭐ {hotel.rating.toFixed(1)}</Text>
          </View>
        </View>

        {/* Location */}
        <Text style={styles.locationText}>📍 {hotel.location}</Text>

        {/* Hotel Type */}
        <View style={styles.typeContainer}>
          <Text style={styles.typeText}>🏷️ {hotel.hotelType} • {hotel.category}</Text>
        </View>

        {/* Price Range */}
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Price per night</Text>
          <Text style={styles.priceValue}>
            {hotel.currency} {hotel.minPrice.toLocaleString()} - {hotel.maxPrice.toLocaleString()}
          </Text>
        </View>

        {/* Room Availability */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Total Rooms</Text>
            <Text style={styles.infoValue}>{hotel.totalRooms}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Available</Text>
            <Text style={styles.infoValue}>{hotel.availableRooms}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Type</Text>
            <Text style={styles.infoValue}>{hotel.hotelType}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 About This Hotel</Text>
          <Text style={styles.descriptionText}>{hotel.description}</Text>
        </View>

        {/* Amenities */}
        {hotel.amenities && hotel.amenities.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>✨ Amenities</Text>
            <View style={styles.amenitiesContainer}>
              {hotel.amenities.map((amenity, index) => (
                <View key={index} style={styles.amenityBadge}>
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📞 Contact</Text>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Phone:</Text>
            <Text style={styles.contactValue}>{hotel.phone}</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Email:</Text>
            <Text style={styles.contactValue}>{hotel.email}</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Admin:</Text>
            <Text style={styles.contactValue}>{hotel.adminName}</Text>
          </View>
        </View>

        {/* Book Now Button */}
        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <Text style={styles.bookButtonText}>📅 Book Now</Text>
        </TouchableOpacity>

        {/* Bottom Spacer */}
        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  hotelImage: {
    width: width,
    height: 280,
  },
  backButtonIcon: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  backButtonIconText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  contentContainer: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  hotelName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1e3c72',
    flex: 1,
  },
  ratingBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  locationText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  typeContainer: {
    marginBottom: 15,
  },
  typeText: {
    fontSize: 14,
    color: '#888',
  },
  priceContainer: {
    backgroundColor: '#f0f4ff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#667eea',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e3c72',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e3c72',
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityBadge: {
    backgroundColor: '#f0f4f8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#d0dce8',
  },
  amenityText: {
    fontSize: 13,
    color: '#444',
  },
  contactItem: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactLabel: {
    fontSize: 15,
    color: '#666',
    width: 70,
    fontWeight: '500',
  },
  contactValue: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  bookButton: {
    backgroundColor: '#667eea',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 20,
  },
  errorBackButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  errorBackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});