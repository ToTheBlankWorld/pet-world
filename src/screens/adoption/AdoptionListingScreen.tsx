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
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../../utils/constants';
import { AdoptionPet } from '../../types';

interface AdoptionListingScreenProps {
  navigation: any;
}

type ViewMode = 'grid' | 'list';
type SpeciesFilter = 'all' | string;

const AdoptionListingScreen: React.FC<AdoptionListingScreenProps> = ({ navigation }) => {
  const [adoptablePets, setAdoptablePets] = useState<AdoptionPet[]>([]);
  const [filteredPets, setFilteredPets] = useState<AdoptionPet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesFilter>('all');

  const species = ['dog', 'cat', 'rabbit', 'bird', 'hamster', 'other'];

  useEffect(() => {
    fetchAdoptablePets();
  }, []);

  useEffect(() => {
    filterPets();
  }, [searchQuery, selectedSpecies, adoptablePets]);

  const fetchAdoptablePets = async () => {
    try {
      setError(null);
      setLoading(true);

      // TODO: Replace with actual API call
      // const response = await getAdoptablePets();

      // Simulated data
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const mockPets: AdoptionPet[] = [
        {
          id: '1',
          name: 'Charlie',
          age: 2,
          breed: 'Labrador Mix',
          species: 'dog',
          photoUrls: ['https://via.placeholder.com/300x300?text=Charlie'],
          description: 'Friendly and energetic dog looking for an active family.',
          temperament: 'Friendly, Energetic, Loyal',
          healthStatus: 'Healthy',
          vaccinated: true,
          neutered: true,
          shelterName: 'Happy Paws Shelter',
          shelterContact: '(555) 123-4567',
          location: 'New York, NY',
          adoptionFee: 150,
          status: 'available',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          name: 'Mittens',
          age: 1,
          breed: 'Domestic Shorthair',
          species: 'cat',
          photoUrls: ['https://via.placeholder.com/300x300?text=Mittens'],
          description: 'Playful kitten loves toys and cuddles.',
          temperament: 'Playful, Affectionate',
          healthStatus: 'Healthy',
          vaccinated: true,
          neutered: false,
          shelterName: 'Whisker Care Center',
          shelterContact: '(555) 987-6543',
          location: 'Los Angeles, CA',
          adoptionFee: 75,
          status: 'available',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '3',
          name: 'Daisy',
          age: 3,
          breed: 'German Shepherd',
          species: 'dog',
          photoUrls: ['https://via.placeholder.com/300x300?text=Daisy'],
          description: 'Intelligent and protective dog, perfect for experienced owners.',
          temperament: 'Intelligent, Protective, Loyal',
          healthStatus: 'Healthy',
          vaccinated: true,
          neutered: true,
          shelterName: 'Happy Paws Shelter',
          shelterContact: '(555) 123-4567',
          location: 'New York, NY',
          adoptionFee: 200,
          status: 'available',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '4',
          name: 'Fluffy',
          age: 2,
          breed: 'Persian',
          species: 'cat',
          photoUrls: ['https://via.placeholder.com/300x300?text=Fluffy'],
          description: 'Calm and quiet cat, ideal for apartment living.',
          temperament: 'Calm, Quiet, Gentle',
          healthStatus: 'Healthy',
          vaccinated: true,
          neutered: true,
          shelterName: 'Whisker Care Center',
          shelterContact: '(555) 987-6543',
          location: 'Los Angeles, CA',
          adoptionFee: 100,
          status: 'available',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '5',
          name: 'Hoppy',
          age: 1,
          breed: 'Holland Lop',
          species: 'rabbit',
          photoUrls: ['https://via.placeholder.com/300x300?text=Hoppy'],
          description: 'Energetic bunny loves vegetables and outdoor time.',
          temperament: 'Energetic, Curious',
          healthStatus: 'Healthy',
          vaccinated: true,
          neutered: false,
          shelterName: 'Small Animal Rescue',
          shelterContact: '(555) 555-5555',
          location: 'Chicago, IL',
          adoptionFee: 50,
          status: 'available',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '6',
          name: 'Tweety',
          age: 3,
          breed: 'Canary',
          species: 'bird',
          photoUrls: ['https://via.placeholder.com/300x300?text=Tweety'],
          description: 'Beautiful songbird with melodious voice.',
          temperament: 'Friendly, Vocal',
          healthStatus: 'Healthy',
          vaccinated: false,
          neutered: false,
          shelterName: 'Exotic Pets Sanctuary',
          shelterContact: '(555) 666-6666',
          location: 'Miami, FL',
          adoptionFee: 75,
          status: 'available',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setAdoptablePets(mockPets);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch adoptable pets');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterPets = () => {
    let filtered = adoptablePets.filter((pet) => pet.status === 'available');

    // Filter by species
    if (selectedSpecies !== 'all') {
      filtered = filtered.filter((pet) => pet.species === selectedSpecies);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (pet) =>
          pet.name.toLowerCase().includes(query) ||
          pet.breed.toLowerCase().includes(query) ||
          pet.shelterName.toLowerCase().includes(query)
      );
    }

    setFilteredPets(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAdoptablePets();
  };

  const handlePetPress = (petId: string) => {
    navigation.navigate('AdoptionPetDetails', { petId });
  };

  const handleAdopt = (petId: string) => {
    navigation.navigate('AdoptionPetDetails', { petId });
  };

  const getSpeciesEmoji = (speciesType: string): string => {
    const emojis: Record<string, string> = {
      dog: '🐕',
      cat: '🐱',
      bird: '🐦',
      rabbit: '🐰',
      hamster: '🐹',
      other: '🐾',
    };
    return emojis[speciesType.toLowerCase()] || '🐾';
  };

  const renderGridItem = (pet: AdoptionPet) => (
    <TouchableOpacity
      style={styles.gridCard}
      onPress={() => handlePetPress(pet.id)}
      activeOpacity={0.7}
    >
      {/* Image */}
      <View style={styles.gridImageContainer}>
        {pet.photoUrls && pet.photoUrls[0] ? (
          <Image
            source={{ uri: pet.photoUrls[0] }}
            style={styles.gridImage}
          />
        ) : (
          <View style={[styles.gridImage, styles.placeholderImage]}>
            <Text style={styles.placeholderEmoji}>{getSpeciesEmoji(pet.species)}</Text>
          </View>
        )}
        {pet.vaccinated && (
          <View style={styles.vaccineCheckBadge}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.gridInfo}>
        <Text style={styles.gridPetName}>{pet.name}</Text>
        <Text style={styles.gridBreed} numberOfLines={1}>
          {pet.breed}
        </Text>
        <View style={styles.gridMetaRow}>
          <Ionicons name="calendar" size={12} color={COLORS.textLight} />
          <Text style={styles.gridMeta}>{pet.age} years old</Text>
        </View>
        <View style={styles.gridMetaRow}>
          <Ionicons name="location" size={12} color={COLORS.textLight} />
          <Text style={styles.gridMeta} numberOfLines={1}>
            {pet.location}
          </Text>
        </View>
        {pet.adoptionFee && (
          <Text style={styles.adoptionFee}>
            Fee: ${pet.adoptionFee}
          </Text>
        )}
        <CustomButton
          title="View"
          onPress={() => handleAdopt(pet.id)}
          variant="primary"
          size="small"
          fullWidth
          style={styles.gridButton}
        />
      </View>
    </TouchableOpacity>
  );

  const renderListItem = (pet: AdoptionPet) => (
    <TouchableOpacity
      style={styles.listCard}
      onPress={() => handlePetPress(pet.id)}
      activeOpacity={0.7}
    >
      {/* Image */}
      <View style={styles.listImageContainer}>
        {pet.photoUrls && pet.photoUrls[0] ? (
          <Image
            source={{ uri: pet.photoUrls[0] }}
            style={styles.listImage}
          />
        ) : (
          <View style={[styles.listImage, styles.placeholderImage]}>
            <Text style={styles.placeholderEmoji}>{getSpeciesEmoji(pet.species)}</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.listContent}>
        <View style={styles.listHeader}>
          <View>
            <Text style={styles.listPetName}>{pet.name}</Text>
            <Text style={styles.listBreed}>{pet.breed}</Text>
          </View>
          {pet.vaccinated && (
            <View style={styles.vaccineChip}>
              <Ionicons name="checkmark" size={12} color={COLORS.white} />
              <Text style={styles.vaccineChipText}>Vaccinated</Text>
            </View>
          )}
        </View>

        <View style={styles.listMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar" size={14} color={COLORS.textLight} />
            <Text style={styles.metaText}>{pet.age} years</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="location" size={14} color={COLORS.textLight} />
            <Text style={styles.metaText}>{pet.location}</Text>
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {pet.description}
        </Text>

        <View style={styles.listFooter}>
          {pet.adoptionFee && (
            <Text style={styles.feeText}>Fee: ${pet.adoptionFee}</Text>
          )}
          <CustomButton
            title="Learn More"
            onPress={() => handleAdopt(pet.id)}
            variant="primary"
            size="small"
            style={styles.listButton}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Finding pets to adopt...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Adoption</Text>
          <Text style={styles.subtitle}>Find your new friend</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={[styles.viewToggle, viewMode === 'grid' && styles.viewToggleActive]}
            onPress={() => setViewMode('grid')}
          >
            <Ionicons name="grid" size={20} color={viewMode === 'grid' ? COLORS.primary : COLORS.textLight} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggle, viewMode === 'list' && styles.viewToggleActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list" size={20} color={viewMode === 'list' ? COLORS.primary : COLORS.textLight} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or breed..."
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

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <FlatList
          data={['all', ...species]}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterButton,
                selectedSpecies === item && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedSpecies(item)}
            >
              <Text style={styles.filterButtonEmoji}>
                {item === 'all' ? '🐾' : getSpeciesEmoji(item)}
              </Text>
              <Text
                style={[
                  styles.filterButtonText,
                  selectedSpecies === item && styles.filterButtonTextActive,
                ]}
              >
                {item === 'all' ? 'All' : item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Error Banner */}
      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={20} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchAdoptablePets}>
            <Text style={styles.retryLink}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pets List/Grid */}
      <FlatList
        data={filteredPets}
        renderItem={({ item }) => viewMode === 'grid' ? renderGridItem(item) : renderListItem(item)}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridColumnWrapper : undefined}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>❤️</Text>
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No pets found' : 'No available pets'}
            </Text>
            <Text style={styles.emptyText}>
              {searchQuery
                ? 'Try a different search'
                : 'Check back soon for new adoptable pets!'}
            </Text>
          </View>
        }
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const { width } = Dimensions.get('window');
const gridItemWidth = (width - 48) / 2;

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
  headerButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  viewToggle: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  viewToggleActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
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
    marginBottom: SPACING.md,
  },
  filterList: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    gap: SPACING.sm,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonEmoji: {
    fontSize: 16,
  },
  filterButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterButtonTextActive: {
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
    paddingVertical: SPACING.md,
  },
  gridColumnWrapper: {
    justifyContent: 'space-between',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  gridCard: {
    width: gridItemWidth,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  gridImageContainer: {
    position: 'relative',
    width: '100%',
    height: gridItemWidth,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  vaccineCheckBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.full,
    padding: 2,
  },
  gridInfo: {
    padding: SPACING.sm,
  },
  gridPetName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  gridBreed: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginBottom: SPACING.sm,
  },
  gridMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  gridMeta: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  adoptionFee: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  gridButton: {
    marginTop: SPACING.sm,
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  listImageContainer: {
    width: 100,
    height: 100,
  },
  listImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderEmoji: {
    fontSize: 32,
  },
  listContent: {
    flex: 1,
    padding: SPACING.md,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  listPetName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  listBreed: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  vaccineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success + '20',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
  },
  vaccineChipText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.success,
  },
  listMeta: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  metaText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  description: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  listFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
  },
  listButton: {
    minWidth: 100,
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
    textAlign: 'center',
  },
});

export default AdoptionListingScreen;
