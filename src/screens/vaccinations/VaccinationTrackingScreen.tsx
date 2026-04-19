import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SectionList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/CustomButton';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../../utils/constants';
import { Vaccination } from '../../types';
import { formatDate, formatDateLong, getDaysUntil } from '../../utils/helpers';

interface VaccinationTrackingScreenProps {
  navigation: any;
}

type TabType = 'upcoming' | 'completed';

const VaccinationTrackingScreen: React.FC<VaccinationTrackingScreenProps> = ({
  navigation,
}) => {
  const [upcomingVaccinations, setUpcomingVaccinations] = useState<Vaccination[]>([]);
  const [completedVaccinations, setCompletedVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');

  useEffect(() => {
    fetchVaccinations();
  }, []);

  const fetchVaccinations = async () => {
    try {
      setError(null);
      setLoading(true);

      // TODO: Replace with actual API calls
      // const response = await getVaccinations();

      // Simulated data
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const today = new Date();
      const mockUpcoming: Vaccination[] = [
        {
          id: '1',
          petId: 'pet1',
          userId: 'user1',
          vaccineType: 'Rabies',
          veterinarian: 'Dr. Smith',
          clinic: 'Happy Paws Clinic',
          dateAdministered: new Date(2024, 0, 15),
          nextDueDate: new Date(today.getFullYear(), today.getMonth() + 1, 20),
          notes: 'Annual booster shot',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          petId: 'pet2',
          userId: 'user1',
          vaccineType: 'FVRCP (Feline)',
          veterinarian: 'Dr. Johnson',
          clinic: 'Whisker Care',
          dateAdministered: new Date(2024, 0, 10),
          nextDueDate: new Date(today.getFullYear(), today.getMonth() + 2, 10),
          notes: 'For Max - Cat vaccine',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const mockCompleted: Vaccination[] = [
        {
          id: '3',
          petId: 'pet1',
          userId: 'user1',
          vaccineType: 'DHPP (Distemper)',
          veterinarian: 'Dr. Smith',
          clinic: 'Happy Paws Clinic',
          dateAdministered: new Date(2023, 11, 15),
          nextDueDate: new Date(2024, 11, 15),
          notes: 'Initial vaccination',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '4',
          petId: 'pet1',
          userId: 'user1',
          vaccineType: 'Rabies',
          veterinarian: 'Dr. Smith',
          clinic: 'Happy Paws Clinic',
          dateAdministered: new Date(2023, 6, 20),
          notes: 'Booster shot',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '5',
          petId: 'pet2',
          userId: 'user1',
          vaccineType: 'FeLV (Feline Leukemia)',
          veterinarian: 'Dr. Johnson',
          clinic: 'Whisker Care',
          dateAdministered: new Date(2023, 5, 10),
          notes: 'First dose',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setUpcomingVaccinations(mockUpcoming);
      setCompletedVaccinations(mockCompleted);
    } catch (err: any) {
      setError(err?.message || 'Failed to load vaccinations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchVaccinations();
  };

  const handleAddVaccination = () => {
    navigation.navigate('AddVaccination');
  };

  const handleVaccinationPress = (vaccinationId: string) => {
    navigation.navigate('VaccinationDetails', { vaccinationId });
  };

  const handleDeleteVaccination = (vaccinationId: string) => {
    Alert.alert(
      'Delete Vaccination',
      'Are you sure you want to delete this vaccination record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Call delete API
              // await deleteVaccination(vaccinationId);
              setUpcomingVaccinations((prev) =>
                prev.filter((v) => v.id !== vaccinationId)
              );
              setCompletedVaccinations((prev) =>
                prev.filter((v) => v.id !== vaccinationId)
              );
              Alert.alert('Success', 'Vaccination record deleted');
            } catch (err) {
              Alert.alert('Error', 'Failed to delete vaccination');
            }
          },
        },
      ]
    );
  };

  const VaccinationCard: React.FC<{ vaccination: Vaccination; isUpcoming: boolean }> = ({
    vaccination,
    isUpcoming,
  }) => {
    const daysUntil = vaccination.nextDueDate
      ? getDaysUntil(vaccination.nextDueDate)
      : null;

    const getStatusColor = () => {
      if (!isUpcoming) return COLORS.success;
      if (daysUntil === null) return COLORS.textLight;
      if (daysUntil < 0) return COLORS.error;
      if (daysUntil <= 7) return COLORS.warning;
      return COLORS.secondary;
    };

    const getStatusLabel = () => {
      if (!isUpcoming) return 'Completed';
      if (daysUntil === null) return 'No due date';
      if (daysUntil < 0) return `${Math.abs(daysUntil)} days overdue`;
      if (daysUntil === 0) return 'Due today';
      if (daysUntil <= 7) return `Due in ${daysUntil} days`;
      return `Due in ${daysUntil} days`;
    };

    return (
      <TouchableOpacity
        style={styles.vaccinationCard}
        onPress={() => handleVaccinationPress(vaccination.id)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.vaccineInfo}>
            <Text style={styles.vaccineName}>{vaccination.vaccineType}</Text>
            {vaccination.clinic && (
              <Text style={styles.clinicName}>{vaccination.clinic}</Text>
            )}
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {getStatusLabel()}
            </Text>
          </View>
        </View>

        <View style={styles.cardDetails}>
          {vaccination.dateAdministered && (
            <View style={styles.detailRow}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={COLORS.textLight}
              />
              <Text style={styles.detailText}>
                Administered: {formatDate(vaccination.dateAdministered)}
              </Text>
            </View>
          )}
          {vaccination.nextDueDate && (
            <View style={styles.detailRow}>
              <Ionicons
                name="alarm-outline"
                size={16}
                color={COLORS.textLight}
              />
              <Text style={styles.detailText}>
                Next due: {formatDate(vaccination.nextDueDate)}
              </Text>
            </View>
          )}
          {vaccination.veterinarian && (
            <View style={styles.detailRow}>
              <Ionicons
                name="person-outline"
                size={16}
                color={COLORS.textLight}
              />
              <Text style={styles.detailText}>Vet: {vaccination.veterinarian}</Text>
            </View>
          )}
        </View>

        {vaccination.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notesText}>{vaccination.notes}</Text>
          </View>
        )}

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleVaccinationPress(vaccination.id)}
          >
            <Ionicons name="pencil" size={18} color={COLORS.secondary} />
            <Text style={[styles.actionText, { color: COLORS.secondary }]}>
              Edit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteVaccination(vaccination.id)}
          >
            <Ionicons name="trash" size={18} color={COLORS.error} />
            <Text style={[styles.actionText, { color: COLORS.error }]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading vaccinations...</Text>
      </View>
    );
  }

  const emptyMessage =
    activeTab === 'upcoming'
      ? 'No upcoming vaccinations'
      : 'No completed vaccinations';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Vaccinations</Text>
          <Text style={styles.subtitle}>Track your pet's vaccines</Text>
        </View>
        <CustomButton
          title="Add"
          onPress={handleAddVaccination}
          variant="primary"
          size="small"
          icon={<Ionicons name="add" size={18} color={COLORS.white} />}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.tabActive]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color={activeTab === 'upcoming' ? COLORS.primary : COLORS.textLight}
            style={{ marginRight: SPACING.xs }}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'upcoming' && styles.tabTextActive,
            ]}
          >
            Upcoming ({upcomingVaccinations.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
          onPress={() => setActiveTab('completed')}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={activeTab === 'completed' ? COLORS.primary : COLORS.textLight}
            style={{ marginRight: SPACING.xs }}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'completed' && styles.tabTextActive,
            ]}
          >
            Completed ({completedVaccinations.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Error Banner */}
      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={20} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchVaccinations}>
            <Text style={styles.retryLink}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      <FlatList
        data={activeTab === 'upcoming' ? upcomingVaccinations : completedVaccinations}
        renderItem={({ item }) => (
          <VaccinationCard
            vaccination={item}
            isUpcoming={activeTab === 'upcoming'}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>
              {activeTab === 'upcoming' ? '💉' : '✅'}
            </Text>
            <Text style={styles.emptyTitle}>{emptyMessage}</Text>
            <Text style={styles.emptyText}>
              {activeTab === 'upcoming'
                ? 'All your pet vaccines are up to date!'
                : 'No vaccination history yet. Add a vaccination record!'}
            </Text>
            <CustomButton
              title="Add Vaccination"
              onPress={handleAddVaccination}
              variant="primary"
              style={styles.emptyButton}
            />
          </View>
        }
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
    backgroundColor: COLORS.background,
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
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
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
  vaccinationCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  vaccineInfo: {
    flex: 1,
  },
  vaccineName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  clinicName: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  statusBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginLeft: SPACING.md,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  cardDetails: {
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  detailText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  notesSection: {
    marginBottom: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
  },
  notesLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  notesText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  actionText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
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
    minWidth: 180,
  },
});

export default VaccinationTrackingScreen;
