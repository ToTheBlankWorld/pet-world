import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PetCard from '../../components/PetCard';
import CustomButton from '../../components/CustomButton';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../../utils/constants';
import { Pet } from '../../types';

interface PetListScreenProps {
  navigation: any;
}

const PetListScreen: React.FC<PetListScreenProps> = ({ navigation }) => {
  const [allPets, setAllPets] = useState<Pet[]>([]);
  const [filteredPets, setFilteredPets] = useState<Pet[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchPets();
  }, []);

  useEffect(() => {
    filterPets();
  }, [searchQuery, selectedFilter, allPets]);

  const fetchPets = async () => {
    try {
      setError(null);
      setLoading(true);

      // TODO: Call actual API endpoint to get pets
      // const response = await getPets();

      // Simulated API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const mockPets: Pet[] = [
        {
          id: '1',
          userId: 'user1',
          name: 'Max',
          breed: 'Golden Retriever',
          species: 'dog',
          age: 3,
          weight: 70,
          color: 'Golden',
          photoUrl: undefined,
          dateOfBirth: new Date(2021, 5, 15),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          userId: 'user1',
          name: 'Bella',
          breed: 'Siamese',
          species: 'cat',
          age: 2,
          weight: 8,
          color: 'Cream',
          photoUrl: undefined,
          dateOfBirth: new Date(2022, 3, 20),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '3',
          userId: 'user1',
          name: 'Charlie',
          breed: 'Labrador',
          species: 'dog',
          age: 5,
          weight: 65,
          color: 'Black',
          photoUrl: undefined,
          dateOfBirth: new Date(2019, 0, 10),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '4',
          userId: 'user1',
          name: 'Daisy',
          breed: 'Lop Bunny',
          species: 'rabbit',
          age: 1,
          weight: 2.5,
          color: 'White',
          photoUrl: undefined,
          dateOfBirth: new Date(2023, 8, 5),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setAllPets(mockPets);
      setFilteredPets(mockPets);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch pets');
      console.error('Fetch pets error:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPets();
    setRefreshing(false);
  };

  const filterPets = () => {
    let filtered = [...allPets];

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (pet) =>
          pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          pet.breed.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by species
    if (selectedFilter) {
      filtered = filtered.filter((pet) => pet.species === selectedFilter);
    }

    setFilteredPets(filtered);
  };

  const handleAddPet = () => {
    navigation.navigate('AddPet');
  };

  const handlePetPress = (petId: string) => {
    navigation.navigate('PetDetails', { petId });
  };

  const handleDeletePet = (petId: string) => {
    Alert.alert(
      'Delete Pet',
      'Are you sure you want to delete this pet?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Call delete API
              // await deletePet(petId);
              setAllPets((prev) => prev.filter((p) => p.id !== petId));
              Alert.alert('Success', 'Pet deleted successfully');
            } catch (err) {
              Alert.alert('Error', 'Failed to delete pet');
            }
          },
        },
      ]
    );
  };

  const handleEditPet = (petId: string) => {
    navigation.navigate('EditPet', { petId });
  };

  const renderFilterButton = (species: string, label: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        selectedFilter === species && styles.filterButtonActive,
      ]}
      onPress={() =>
        setSelectedFilter(selectedFilter === species ? null : species)
      }
    >
      <Text
        style={[
          styles.filterButtonText,
          selectedFilter === species && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateIcon}>🐾</Text>
      <Text style={styles.emptyStateTitle}>No Pets Found</Text>
      {searchQuery || selectedFilter ? (
        <Text style={styles.emptyStateText}>
          Try adjusting your search or filters
        </Text>
      ) : (
        <Text style={styles.emptyStateText}>
          You haven't added any pets yet
        </Text>
      )}
      {!searchQuery && !selectedFilter && (
        <CustomButton
          title="Add Your First Pet"
          onPress={handleAddPet}
          variant="primary"
          style={styles.emptyStateButton}
        />
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading pets...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredPets}
        renderItem={({ item }) => (
          <View style={styles.petCardContainer}>
            <PetCard
              pet={item}
              onPress={handlePetPress}
              onEdit={handleEditPet}
              onDelete={handleDeletePet}
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        scrollEnabled={true}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>My Pets</Text>
                <Text style={styles.subtitle}>
                  {filteredPets.length} pet{filteredPets.length !== 1 ? 's' : ''}
                </Text>
              </View>
              <CustomButton
                title="Add Pet"
                onPress={handleAddPet}
                variant="primary"
                size="small"
                icon={<Ionicons name="add" size={18} color={COLORS.white} />}
              />
            </View>

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={20} color={COLORS.error} />
                <Text style={styles.errorBannerText}>{error}</Text>
                <TouchableOpacity onPress={fetchPets}>
                  <Text style={styles.retryLink}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search"
                size={20}
                color={COLORS.textLight}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search pets by name or breed..."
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
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
              >
                {renderFilterButton('dog', '🐕 Dogs')}
                {renderFilterButton('cat', '🐱 Cats')}
                {renderFilterButton('rabbit', '🐰 Rabbits')}
                {renderFilterButton('bird', '🐦 Birds')}
                {renderFilterButton('hamster', '🐹 Hamsters')}
              </ScrollView>
            </View>
          </>
        }
        ListEmptyComponent={renderEmptyState()}
        contentContainerStyle={filteredPets.length === 0 ? styles.emptyListContent : undefined}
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
  centerContent: {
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
    alignItems: 'flex-start',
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
  errorBannerText: {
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
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.md,
    backgroundColor: COLORS.white,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterButtonTextActive: {
    color: COLORS.white,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  petCardContainer: {
    flex: 1,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xxl,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  emptyStateTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  emptyStateButton: {
    minWidth: 200,
  },
});

export default PetListScreen;
