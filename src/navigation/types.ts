import { NavigatorScreenParams } from '@react-navigation/native';

/**
 * Auth Stack Navigation - For unauthenticated users
 */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/**
 * Main Tab Navigation - For authenticated users
 */
export type MainTabParamList = {
  Home: undefined;
  Pets: undefined;
  Vaccinations: undefined;
  Health: undefined;
  LostPets: undefined;
  Adoption: undefined;
  Profile: undefined;
};

/**
 * Root Stack Navigation - Combines auth and main stacks
 * This is the top-level navigator
 */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  // Detail screens that can be accessed from anywhere
  PetDetails: {
    petId: string;
  };
  VaccinationDetails: {
    vaccinationId: string;
  };
  HealthRecordDetails: {
    recordId: string;
  };
  LostPetDetails: {
    lostPetId: string;
  };
  AdoptionPetDetails: {
    petId: string;
  };
};

/**
 * Screen Names Constants - Use these instead of string literals
 */
export const SCREEN_NAMES = {
  // Auth Stack
  LOGIN: 'Login',
  REGISTER: 'Register',

  // Main Tabs
  HOME: 'Home',
  PETS: 'Pets',
  VACCINATIONS: 'Vaccinations',
  HEALTH: 'Health',
  LOST_PETS: 'LostPets',
  ADOPTION: 'Adoption',
  PROFILE: 'Profile',

  // Detail Screens
  PET_DETAILS: 'PetDetails',
  VACCINATION_DETAILS: 'VaccinationDetails',
  HEALTH_RECORD_DETAILS: 'HealthRecordDetails',
  LOST_PET_DETAILS: 'LostPetDetails',
  ADOPTION_PET_DETAILS: 'AdoptionPetDetails',

  // Root
  AUTH: 'Auth',
  MAIN: 'Main',
} as const;

/**
 * Deep Linking Configuration
 */
export const linking = {
  prefixes: ['petworld://', 'https://petworld.app'],
  config: {
    screens: {
      Auth: {
        screens: {
          Login: 'login',
          Register: 'register',
        },
      },
      Main: {
        screens: {
          Home: 'home',
          Pets: 'pets',
          Vaccinations: 'vaccinations',
          Health: 'health',
          LostPets: 'lost-pets',
          Adoption: 'adoption',
          Profile: 'profile',
        },
      },
      PetDetails: 'pets/:petId',
      VaccinationDetails: 'vaccinations/:vaccinationId',
      HealthRecordDetails: 'health/:recordId',
      LostPetDetails: 'lost-pets/:lostPetId',
      AdoptionPetDetails: 'adoption/:petId',
      NotFound: '*',
    },
  },
};
