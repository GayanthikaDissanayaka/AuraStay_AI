import { router } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { db } from '../firebase/firebase';

const { width } = Dimensions.get('window');

interface Hotel {
  id: string;
  name: string;
  location: string;
  price: number;          // we'll compute this
  minPrice?: number;
  maxPrice?: number;
  rating: number;
  image: string;
  description: string;
  amenities?: string[];
  city?: string;
  country?: string;
  images?: string[];      // array of photo URLs
}

export default function BrowseHotelScreen() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔍 Fetching hotels...');

      const hotelsCollection = collection(db, 'hotels');
      const hotelSnapshot = await getDocs(hotelsCollection);

      if (hotelSnapshot.empty) {
        console.log('⚠️ No hotels found in Firestore.');
        setHotels([]);
        setLoading(false);
        return;
      }

      console.log(`✅ Found ${hotelSnapshot.size} hotels.`);

      // Map documents to Hotel objects with computed price
      const hotelList: Hotel[] = hotelSnapshot.docs.map((doc) => {
        const data = doc.data();

        // Compute a representative price (use minPrice if available, else fallback)
        const minPrice = Number(data.minPrice) || 0;
        const maxPrice = Number(data.maxPrice) || 0;
        const price = maxPrice > 0 ? (minPrice + maxPrice) / 2 : minPrice;

        // Get primary image: use 'image' field, or first from 'images' array, or fallback
        let image = data.image || '';
        if (!image && data.images && data.images.length > 0) {
          image = data.images[0];
        }
        if (!image) {
          image = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500';
        }

        // Build location string
        const location = data.location || `${data.city || ''}, ${data.country || ''}`.trim() || 'Unknown location';

        return {
          id: doc.id,
          name: data.name || 'Unnamed Hotel',
          location: location,
          price: price,
          minPrice: minPrice,
          maxPrice: maxPrice,
          rating: data.rating || 0,
          image: image,
          description: data.description || 'No description available.',
          amenities: data.amenities || [],
          city: data.city || '',
          country: data.country || '',
          images: data.images || [],
        };
      });

      setHotels(hotelList);
      console.log('✅ Hotels loaded:', hotelList.length);
    } catch (error: any) {
      console.error('❌ Error fetching hotels:', error);
      setError(error.message || 'Failed to load hotels.');
    } finally {
      setLoading(false);
    }
  };

  // Search filter
  const filteredHotels = hotels.filter(
    (hotel) =>
      hotel.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hotel.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleHotelPress = (hotel: Hotel) => {
    router.push(`/hotel/${hotel.id}` as any);
  };

  const renderHotelCard = ({ item }: { item: Hotel }) => (
    <TouchableOpacity
      style={styles.hotelCard}
      onPress={() => handleHotelPress(item)}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.image }} style={styles.hotelImage} />

      <View style={styles.hotelInfo}>
        <Text style={styles.hotelName}>{item.name}</Text>
        <Text style={styles.hotelLocation}>📍 {item.location}</Text>
        <Text style={styles.rating}>⭐ {item.rating.toFixed(1)} / 5</Text>
        <Text style={styles.hotelPrice}>LKR {item.price.toFixed(0)} / night</Text>
        <Text style={styles.hotelDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.bookButton}>
          <Text style={styles.bookButtonText}>View Details →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // --- Loading State ---
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading hotels...</Text>
      </View>
    );
  }

  // --- Error State ---
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>❌ {error}</Text>
        <TouchableOpacity onPress={fetchHotels} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- Main Render ---
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Browse Hotels</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search hotel or location..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {filteredHotels.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.noHotelsText}>
            {searchQuery.trim().length > 0
              ? 'No hotels match your search.'
              : 'No hotels available yet.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHotels}
          renderItem={renderHotelCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#1e3c72',
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  searchContainer: {
    padding: 15,
    backgroundColor: '#fff',
  },
  searchInput: {
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
  },
  listContainer: {
    padding: 15,
  },
  hotelCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 3,
  },
  hotelImage: {
    width: '100%',
    height: 200,
  },
  hotelInfo: {
    padding: 15,
  },
  hotelName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  hotelLocation: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  rating: {
    marginTop: 8,
    color: '#f59e0b',
  },
  hotelPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
    marginTop: 8,
  },
  hotelDescription: {
    marginTop: 8,
    color: '#777',
    lineHeight: 20,
  },
  bookButton: {
    marginTop: 12,
    backgroundColor: '#667eea',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  noHotelsText: {
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});