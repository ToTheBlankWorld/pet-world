import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import CustomButton from '../../components/CustomButton';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../../utils/constants';
import {
  validatePetName,
  validateBreed,
  validateAge,
} from '../../utils/validators';
import { AddPetFormData, Pet } from '../../types';

interface AddPetScreenProps {
  navigation: any;
  route?: any;
}

const PET_SPECIES = [
  { label: 'Dog', value: 'dog', icon: '🐕' },
  { label: 'Cat', value: 'cat', icon: '🐱' },
  { label: 'Bird', value: 'bird', icon: '🐦' },
  { label: 'Rabbit', value: 'rabbit', icon: '🐰' },
  { label: 'Hamster', value: 'hamster', icon: '🐹' },
  { label: 'Other', value: 'other', icon: '🐾' },
];

const AddPetScreen: React.FC<AddPetScreenProps> = ({ navigation, route }) => {
  const isEditing = !!route?.params?.petId;

  // Form state
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('dog');
  const [dateOfBirth, setDateOfBirth] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [weight, setWeight] = useState('');
  const [color, setColor] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSpeciesSelector, setShowSpeciesSelector] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    const nameValidation = validatePetName(name);
    if (!nameValidation.valid) {
      newErrors.name = nameValidation.error || 'Invalid pet name';
    }

    const breedValidation = validateBreed(breed);
    if (!breedValidation.valid) {
      newErrors.breed = breedValidation.error || 'Invalid breed';
    }

    if (weight) {
      const weightNum = parseFloat(weight);
      if (isNaN(weightNum) || weightNum <= 0 || weightNum > 200) {
        newErrors.weight = 'Weight must be between 0 and 200 kg';
      }
    }

    if (!dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const dob = new Date(dateOfBirth);
      if (dob > new Date()) {
        newErrors.dateOfBirth = 'Date of birth cannot be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'We need access to your photo library to add a pet photo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'We need access to your camera to take a pet photo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handleAddPhoto = () => {
    Alert.alert('Add Photo', 'Choose how to add a photo', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Take Photo', onPress: takePhoto },
      { text: 'Choose from Library', onPress: pickImage },
    ]);
  };

  const handleSavePet = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const petData: AddPetFormData = {
        name: name.trim(),
        breed: breed.trim(),
        species: selectedSpecies as any,
        age: calculateAge(dateOfBirth),
        weight: weight ? parseFloat(weight) : undefined,
        color: color || undefined,
        dateOfBirth: new Date(dateOfBirth),
        photoUrl: photoUri || undefined,
      };

      // TODO: Call API to save pet
      // const response = await addPet(petData);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      Alert.alert('Success', 'Pet added successfully!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('Pets');
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to save pet');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return Math.max(0, age);
  };

  const SpeciesSelector = () => (
    <View style={styles.speciesSelectorContainer}>
      <View style={styles.speciesGrid}>
        {PET_SPECIES.map((species) => (
          <TouchableOpacity
            key={species.value}
            style={[
              styles.speciesOption,
              selectedSpecies === species.value && styles.speciesOptionSelected,
            ]}
            onPress={() => {
              setSelectedSpecies(species.value);
              setShowSpeciesSelector(false);
            }}
          >
            <Text style={styles.speciesIcon}>{species.icon}</Text>
            <Text style={styles.speciesLabel}>{species.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const getSpeciesLabel = () => {
    return PET_SPECIES.find((s) => s.value === selectedSpecies)?.label || 'Select Species';
  };

  const getSpeciesEmoji = () => {
    return PET_SPECIES.find((s) => s.value === selectedSpecies)?.icon || '🐾';
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Add Your Pet</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Photo Section */}
        <View style={styles.photoSection}>
          {photoUri ? (
            <View style={styles.photoContainer}>
              <Image
                source={{ uri: photoUri }}
                style={styles.photoImage}
              />
              <TouchableOpacity
                style={styles.removePhotoButton}
                onPress={() => setPhotoUri(null)}
              >
                <Ionicons name="close-circle" size={32} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons
                name="camera"
                size={48}
                color={COLORS.textLight}
              />
              <Text style={styles.photoPlaceholderText}>Add Pet Photo</Text>
            </View>
          )}
          <CustomButton
            title={photoUri ? 'Change Photo' : 'Add Photo'}
            onPress={handleAddPhoto}
            variant="outline"
            size="small"
            fullWidth
            style={styles.photoButton}
          />
        </View>

        {/* Form Fields */}
        <View style={styles.form}>
          {/* Pet Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pet Name *</Text>
            <View style={[styles.inputContainer, errors.name && styles.inputError]}>
              <TextInput
                style={styles.input}
                placeholder="e.g., Max"
                placeholderTextColor={COLORS.textLighter}
                value={name}
                onChangeText={setName}
                editable={!loading}
                maxLength={30}
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Species Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Species *</Text>
            <TouchableOpacity
              style={[
                styles.inputContainer,
                styles.speciesInput,
                errors.name && styles.inputError,
              ]}
              onPress={() => setShowSpeciesSelector(!showSpeciesSelector)}
              disabled={loading}
            >
              <Text style={styles.speciesDisplay}>
                {getSpeciesEmoji()} {getSpeciesLabel()}
              </Text>
              <Ionicons
                name={showSpeciesSelector ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.textLight}
              />
            </TouchableOpacity>
            {showSpeciesSelector && <SpeciesSelector />}
          </View>

          {/* Breed */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Breed *</Text>
            <View style={[styles.inputContainer, errors.breed && styles.inputError]}>
              <TextInput
                style={styles.input}
                placeholder="e.g., Golden Retriever"
                placeholderTextColor={COLORS.textLighter}
                value={breed}
                onChangeText={setBreed}
                editable={!loading}
                maxLength={50}
              />
            </View>
            {errors.breed && <Text style={styles.errorText}>{errors.breed}</Text>}
          </View>

          {/* Date of Birth */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth *</Text>
            <View style={[styles.inputContainer, errors.dateOfBirth && styles.inputError]}>
              <Ionicons
                name="calendar"
                size={20}
                color={COLORS.textLight}
                style={{ marginRight: SPACING.sm }}
              />
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textLighter}
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
                editable={!loading}
                keyboardType="default"
              />
            </View>
            {errors.dateOfBirth && (
              <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
            )}
            <Text style={styles.ageInfo}>Age: {calculateAge(dateOfBirth)} years</Text>
          </View>

          {/* Weight */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Weight (kg)</Text>
            <View style={[styles.inputContainer, errors.weight && styles.inputError]}>
              <TextInput
                style={styles.input}
                placeholder="e.g., 25.5"
                placeholderTextColor={COLORS.textLighter}
                value={weight}
                onChangeText={setWeight}
                editable={!loading}
                keyboardType="decimal-pad"
              />
              <Text style={styles.unit}>kg</Text>
            </View>
            {errors.weight && <Text style={styles.errorText}>{errors.weight}</Text>}
          </View>

          {/* Color */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Color/Markings</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="e.g., Golden, Brown and white"
                placeholderTextColor={COLORS.textLighter}
                value={color}
                onChangeText={setColor}
                editable={!loading}
                maxLength={50}
              />
            </View>
          </View>
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <CustomButton
            title="Add Pet"
            onPress={handleSavePet}
            loading={loading}
            disabled={loading}
            fullWidth
            variant="primary"
            size="large"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.lg,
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
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
  },
  photoSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  photoContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  photoImage: {
    width: '100%',
    height: 250,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
  },
  removePhotoButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.full,
  },
  photoPlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  photoPlaceholderText: {
    marginTop: SPACING.md,
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
  },
  photoButton: {
    marginBottom: SPACING.md,
  },
  form: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.white,
    height: 50,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  unit: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
    marginLeft: SPACING.sm,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
  },
  ageInfo: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
  speciesInput: {
    justifyContent: 'space-between',
  },
  speciesDisplay: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  speciesSelectorContainer: {
    marginTop: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  speciesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  speciesOption: {
    flex: 1,
    minWidth: '30%',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  speciesOptionSelected: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  speciesIcon: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  speciesLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonContainer: {
    paddingHorizontal: SPACING.lg,
  },
});

export default AddPetScreen;
