import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../../utils/constants';
import { LostPet } from '../../types';
import { formatDateLong, calculateDistance } from '../../utils/helpers';

interface LostPetsListScreenProps {
  navigation: any;
}

const LostPetsListScreen: React.FC<LostPetsListScreenProps> = ({ navigation }) => {
  const [allPets, setAllPets] = useState<LostPet[]>([]);
  const [filteredPets, setFilteredPets] = useState<LostPet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'found'>('active');
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    fetchLostPets();
    getUserLocation();
  }, []);

  useEffect(() => {
    filterPets();
  }, [searchQuery, selectedFilter, allPets]);

  const getUserLocation = async () => {
    try {
      // TODO: Implement actual geolocation
      // For now, use a default location
      setUserLocation({ latitude: 40.7128, longitude: -74.0060 });
    } catch (err) {
      console.error('Failed to get user location:', err);
    }
  };

  const fetchLostPets = async () => {
    try {
      setError(null);
      setLoading(true);

      // TODO: Replace with actual API call
      // const response = await getLostPets();

      // Simulated data
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const mockLostPets: LostPet[] = [
        {
          id: '1',
          userId: 'user1',
          petId: undefined,
          petName: 'Buddy',
          species: 'dog',
          breed: 'Golden Retriever',
          description: 'Golden colored dog, about 2 years old. Very friendly. Lost near Central Park.',
          photoUrl: 'https://via.placeholder.com/300x200?text=Golden+Retriever',
          lastSeenLocation: {
            latitude: 40.7829,
            longitude: -73.9654,
            address: 'Central Park, New York, NY',
          },
          lastSeenDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          rewardAmount: 500,
          contactPhone: '(555) 123-4567',
          contactEmail: 'owner@example.com',
          status: 'active',
          views: 342,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
        {
          id: '2',
          userId: 'user2',
          petId: undefined,
          petName: 'Luna',
          species: 'cat',
          breed: 'Siamese',
          description: 'Blue-eyed Siamese cat. Answers to Luna. Lost in Downtown Manhattan area.',
          photoUrl: 'https://via.placeholder.com/300x200?text=Siamese+Cat',
          lastSeenLocation: {
            latitude: 40.7489,
            longitude: -73.9680,
            address: 'Downtown Manhattan, New York, NY',
          },
          lastSeenDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          rewardAmount: 300,
          contactPhone: '(555) 987-6543',
          contactEmail: 'luna.owner@example.com',
          status: 'active',
          views: 512,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          id: '3',
          userId: 'user3',
          petId: undefined,
          petName: 'Whiskers',
          species: 'cat',
          breed: 'Tabby',
          description: 'Orange tabby cat with white paws. Lost near Brooklyn Bridge.',
          photoUrl: 'https://via.placeholder.com/300x200?text=Tabby+Cat',
          lastSeenLocation: {
            latitude: 40.7061,
            longitude: -73.9969,
            address: 'Brooklyn Bridge, New York, NY',
          },
          lastSeenDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          rewardAmount: 200,
          contactPhone: '(555) 456-7890',
          contactEmail: 'whiskers@example.com',
          status: 'found',
          views: 687,
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      ];

      setAllPets(mockLostPets);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch lost pets');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterPets = () => {
    let filtered = [...allPets];

    // Filter by status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter((pet) => pet.status === selectedFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (pet) =>
          pet.petName.toLowerCase().includes(query) ||
          pet.breed.toLowerCase().includes(query) ||
          pet.description.toLowerCase().includes(query)
      );
    }

    setFilteredPets(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchLostPets();
  };

  const handleReportLostPet = () => {
    navigation.navigate('ReportLostPet');
  };

  const handlePetPress = (lostPetId: string) => {
    navigation.navigate('LostPetDetails', { lostPetId });
  };

  const handleContactOwner = (phone: string) => {
    Alert.alert('Contact Owner', `Call ${phone}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call', onPress: () => console.log('Calling:', phone) },
    ]);
  };

  const getStatusBadgeColor = (status: 'active' | 'found' | 'resolved'): string => {
    switch (status) {
      case 'active':
        return COLORS.warning;
      case 'found':
        return COLORS.success;
      case 'resolved':
        return COLORS.info;
      default:
        return COLORS.textLight;
    }
  };

  const getStatusLabel = (status: 'active' | 'found' | 'resolved'): string => {
    switch (status) {
      case 'active':
        return 'Still Missing';
      case 'found':
        return 'Found';
      case 'resolved':
        return 'Resolved';
      default:
        return 'Unknown';
    }
  };

  const LostPetCard: React.FC<{ pet: LostPet }> = ({ pet }) => {
    const distance = userLocation
      ? calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          pet.lastSeenLocation.latitude,
          pet.lastSeenLocation.longitude
        )
      : null;

    return (
      <TouchableOpacity
        style={styles.petCard}
        onPress={() => handlePetPress(pet.id)}
        activeOpacity={0.8}
      >
        {/* Image */}
        <View style={styles.imageContainer}>
          {pet.photoUrl ? (
            <Image source={{ uri: pet.photoUrl }} style={styles.petImage} />
          ) : (
            <View style={[styles.petImage, styles.imagePlaceholder]}>
              <Ionicons name="image" size={48} color={COLORS.textLighter} />
            </View>
          )}

          {/* Status Badge */}
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusBadgeColor(pet.status) },
            ]}
          >
            <Text style={styles.statusBadgeText}>
              {getStatusLabel(pet.status)}
            </Text>
          </View>

          {/* Views Counter */}
          <View style={styles.viewsCounter}>
            <Ionicons name="eye" size={14} color={COLORS.white} />
            <Text style={styles.viewsText}>{pet.views}</Text>
          </View>
        </View>

        {/* Pet Info */}
        <View style={styles.cardContent}>
          <View style={styles.headerRow}>
            <View style={styles.petNameContainer}>
              <Text style={styles.petName}>{pet.petName}</Text>
              <Text style={styles.petBreed}>{pet.breed}</Text>
            </View>
            {pet.rewardAmount && (
              <View style={styles.rewardBadge}>
                <Ionicons name="cash" size={16} color={COLORS.primary} />
                <Text style={styles.rewardAmount}>${pet.rewardAmount}</Text>
              </View>
            )}
          </View>

          {/* Description */}
          <Text style={styles.description} numberOfLines={2}>
            {pet.description}
          </Text>

          {/* Location & Distance */}
          <View style={styles.locationRow}>
            <Ionicons name="location" size={16} color={COLORS.warning} />
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>
                {pet.lastSeenLocation.address}
              </Text>
              {distance && (
                <Text style={styles.distanceText}>
                  {distance.toFixed(1)} miles away
                </Text>
              )}
            </View>
          </View>

          {/* Last Seen Date */}
          <View style={styles.dateRow}>
            <Ionicons name="calendar" size={14} color={COLORS.textLight} />
            <Text style={styles.dateText}>
              Last seen: {formatDateLong(pet.lastSeenDate)}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleContactOwner(pet.contactPhone)}
            >
              <Ionicons name="call" size={18} color={COLORS.primary} />
              <Text style={styles.actionButtonText}>Call Owner</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.shareButton]}
              onPress={() => {
                Alert.alert('Share', 'Share this post to help find ' + pet.petName);
              }}
            >
              <Ionicons name="share-social" size={18} color={COLORS.primary} />
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading lost pets...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Lost Pets</Text>
          <Text style={styles.subtitle}>Help bring them home</Text>
        </View>
        <CustomButton
          title="Report"
          onPress={handleReportLostPet}
          variant="primary"
          size="small"
          icon={<Ionicons name="alert" size={16} color={COLORS.white} />}
        />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, breed, or description..."
          placeholderTextColor={COLORS.textLighter}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterTab,
            selectedFilter === 'all' && styles.filterTabActive,
          ]}
          onPress={() => setSelectedFilter('all')}
        >
          <Text
            style={[
              styles.filterTabText,
              selectedFilter === 'all' && styles.filterTabTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterTab,
            selectedFilter === 'active' && styles.filterTabActive,
          ]}
          onPress={() => setSelectedFilter('active')}
        >
          <Text
            style={[
              styles.filterTabText,
              selectedFilter === 'active' && styles.filterTabTextActive,
            ]}
          >
            Missing
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterTab,
            selectedFilter === 'found' && styles.filterTabActive,
          ]}
          onPress={() => setSelectedFilter('found')}
        >
          <Text
            style={[
              styles.filterTabText,
              selectedFilter === 'found' && styles.filterTabTextActive,
            ]}
          >
            Found
          </Text>
        </TouchableOpacity>
      </View>

      {/* Error Banner */}
      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={20} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchLostPets}>
            <Text style={styles.retryLink}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Lost Pets List */}
      <FlatList
        data={filteredPets}
        renderItem={({ item }) => <LostPetCard pet={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>😊</Text>
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No results found' : 'No lost pets reported'}
            </Text>
            <Text style={styles.emptyText}>
              {searchQuery
                ? 'Try a different search term'
                : 'Hopefully all pets are safe and sound!'}
            </Text>
            {!searchQuery && (
              <CustomButton
                title="Report a Lost Pet"
                onPress={handleReportLostPet}
                variant="primary"
                style={styles.emptyButton}
              />
            )}
          </View>
        }
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  filterTab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterTabTextActive: {
    color: COLORS.white,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.error + '15',
    borderRadius: BORDER_RADIUS.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.error,
  },
  errorText: {
    flex: 1,
    marginLeft: SPACING.md,
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
  retryLink: {
    color: COLORS.error,
    fontWeight: '600',
    fontSize: FONT_SIZES.sm,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  petCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    backgroundColor: COLORS.surface,
  },
  petImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  statusBadge: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
  },
  statusBadgeText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
  },
  viewsCounter: {
    position: 'absolute',
    bottom: SPACING.md,
    right: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.black + '60',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
  },
  viewsText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  cardContent: {
    padding: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  petNameContainer: {
    flex: 1,
  },
  petName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  petBreed: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.xs,
  },
  rewardAmount: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  description: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  locationInfo: {
    flex: 1,
  },
  locationText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  distanceText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dateText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: SPACING.sm,
  },
  shareButton: {
    backgroundColor: COLORS.primary + '10',
  },
  actionButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  emptyButton: {
    paddingHorizontal: SPACING.xl,
  },
});

export default LostPetsListScreen;
