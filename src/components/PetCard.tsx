import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Pet } from '../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../utils/colors';
import { ageToString } from '../utils/helpers';

interface PetCardProps {
  pet: Pet;
  onPress: (petId: string) => void;
  onDelete?: (petId: string) => void;
  onEdit?: (petId: string) => void;
}

const { width } = Dimensions.get('window');
const cardWidth = (width - SPACING.md * 3) / 2;

export const PetCard: React.FC<PetCardProps> = ({
  pet,
  onPress,
  onDelete,
  onEdit,
}) => {
  const handleDelete = () => {
    if (onDelete) {
      onDelete(pet.id);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(pet.id);
    }
  };

  const petAge = ageToString(pet.dateOfBirth);

  const getPetTypeEmoji = (type: string) => {
    const emojis: Record<string, string> = {
      dog: '🐕',
      cat: '🐱',
      bird: '🐦',
      rabbit: '🐰',
      hamster: '🐹',
      other: '🐾',
    };
    return emojis[type.toLowerCase()] || '🐾';
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(pet.id)}
      activeOpacity={0.7}
    >
      {/* Pet Image */}
      <View style={styles.imageContainer}>
        {pet.photoUrl ? (
          <Image
            source={{ uri: pet.photoUrl }}
            style={styles.image}
            onError={() => console.log('Image load error')}
          />
        ) : (
          <View style={[styles.image, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>
              {getPetTypeEmoji(pet.species)}
            </Text>
          </View>
        )}
      </View>

      {/* Pet Info */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {pet.name}
          </Text>
          <Text style={styles.emoji}>{getPetTypeEmoji(pet.species)}</Text>
        </View>

        <Text style={styles.breed} numberOfLines={1}>
          {pet.breed}
        </Text>

        <View style={styles.infoRow}>
          <View style={styles.infoBadge}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.primary} />
            <Text style={styles.infoText}>{petAge}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.editBtn]}
              onPress={handleEdit}
            >
              <Ionicons name="pencil" size={16} color={COLORS.white} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={handleDelete}
            >
              <Ionicons name="trash" size={16} color={COLORS.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: cardWidth,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  imageContainer: {
    width: '100%',
    height: cardWidth,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  content: {
    padding: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  emoji: {
    fontSize: 18,
    marginLeft: SPACING.xs,
  },
  breed: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  infoText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtn: {
    backgroundColor: COLORS.secondary,
  },
  deleteBtn: {
    backgroundColor: COLORS.error,
  },
});

export default PetCard;
