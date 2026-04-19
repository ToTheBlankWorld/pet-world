import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import PetCard from '../../components/PetCard';
import CustomButton from '../../components/CustomButton';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../../utils/constants';
import { Pet, DashboardStats } from '../../types';

type DashboardScreenProps = NativeStackScreenProps<any, 'Dashboard'>;

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPets: 0,
    upcomingVaccinations: 0,
    completedVaccinations: 0,
    pendingHealthCheckups: 0,
    activeLostPets: 0,
  });
  const [recentPets, setRecentPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setError('');
      setLoading(true);

      // TODO: Replace with actual API calls
      // const statsResponse = await getDashboardStats();
      // const petsResponse = await getRecentPets(5);

      // Simulated data for now
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setStats({
        totalPets: 4,
        upcomingVaccinations: 2,
        completedVaccinations: 8,
        pendingHealthCheckups: 1,
        activeLostPets: 0,
      });

      setRecentPets([
        {
          id: '1',
          userId: 'user1',
          name: 'Max',
          breed: 'Golden Retriever',
          species: 'dog',
          age: 3,
          weight: 30,
          photoUrl: 'https://via.placeholder.com/200',
          dateOfBirth: new Date(2021, 0, 15),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          userId: 'user1',
          name: 'Luna',
          breed: 'Persian',
          species: 'cat',
          age: 2,
          weight: 4,
          photoUrl: 'https://via.placeholder.com/200',
          dateOfBirth: new Date(2022, 5, 20),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);
    } catch (err: any) {
      setError(err?.message || 'Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const handleAddPet = () => {
    navigation.navigate('AddPet');
  };

  const handleViewVaccinations = () => {
    navigation.navigate('Vaccinations');
  };

  const handlePetPress = (petId: string) => {
    navigation.navigate('PetDetails', { petId });
  };

  const renderStatCard = (
    label: string,
    value: number,
    icon: string,
    color: string,
    onPress?: () => void
  ) => (
    <TouchableOpacity
      style={[styles.statCard, { borderLeftColor: color }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.statIconContainer, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
    </TouchableOpacity>
  );

  const renderQuickActions = () => (
    <View style={styles.quickActionsContainer}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={handleAddPet}
        >
          <View style={[styles.actionIcon, { backgroundColor: COLORS.primary + '15' }]}>
            <Ionicons name="add-circle" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.actionLabel}>Add Pet</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={handleViewVaccinations}
        >
          <View style={[styles.actionIcon, { backgroundColor: COLORS.secondary + '15' }]}>
            <Ionicons name="medkit" size={32} color={COLORS.secondary} />
          </View>
          <Text style={styles.actionLabel}>Vaccines</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('LostPets')}
        >
          <View style={[styles.actionIcon, { backgroundColor: COLORS.warning + '15' }]}>
            <Ionicons name="search" size={32} color={COLORS.warning} />
          </View>
          <Text style={styles.actionLabel}>Lost Pets</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Adoption')}
        >
          <View style={[styles.actionIcon, { backgroundColor: COLORS.success + '15' }]}>
            <Ionicons name="heart" size={32} color={COLORS.success} />
          </View>
          <Text style={styles.actionLabel}>Adoption</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRecentPets = () => (
    <View style={styles.recentPetsContainer}>
      <View style={styles.recentPetsHeader}>
        <Text style={styles.sectionTitle}>Recent Pets</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Pets')}>
          <Text style={styles.viewAllLink}>View All</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={recentPets}
        renderItem={({ item }) => (
          <View style={styles.petCardWrapper}>
            <PetCard
              pet={item}
              onPress={handlePetPress}
              onEdit={handlePetPress}
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.petListColumnWrapper}
        scrollEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="paw" size={48} color={COLORS.textLighter} />
            <Text style={styles.emptyText}>No pets yet. Add your first pet!</Text>
          </View>
        }
      />
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.greeting}>Welcome!</Text>
        <Text style={styles.subGreeting}>Here's your pet overview</Text>
      </View>
      <TouchableOpacity
        style={styles.profileButton}
        onPress={() => navigation.navigate('Profile')}
      >
        <Ionicons name="person-circle" size={40} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );

  const renderStatsSection = () => (
    <View style={styles.statsSection}>
      {renderStatCard(
        'Total Pets',
        stats.totalPets,
        'paw',
        COLORS.primary,
        () => navigation.navigate('Pets')
      )}
      {renderStatCard(
        'Upcoming Vaccines',
        stats.upcomingVaccinations,
        'medkit',
        COLORS.secondary,
        handleViewVaccinations
      )}
      {renderStatCard(
        'Health Checkups',
        stats.pendingHealthCheckups,
        'heart',
        COLORS.warning,
        () => navigation.navigate('Health')
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={[{ id: 'dashboard' }]}
        renderItem={() => (
          <View>
            {renderHeader()}
            {renderStatsSection()}
            {renderQuickActions()}
            {renderRecentPets()}
          </View>
        )}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />
      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={20} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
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
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
  },
  greeting: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subGreeting: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginTop: SPACING.xs,
  },
  profileButton: {
    padding: SPACING.sm,
  },
  statsSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  statValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    marginTop: SPACING.xs,
  },
  quickActionsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  actionLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  recentPetsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  recentPetsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  viewAllLink: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  petListColumnWrapper: {
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  petCardWrapper: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.error + '15',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.error,
  },
  errorText: {
    marginLeft: SPACING.md,
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
    flex: 1,
  },
});

export default DashboardScreen;
