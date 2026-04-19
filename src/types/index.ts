// User & Authentication
export interface User {
  id: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

// Pet Management
export interface Pet {
  id: string;
  userId: string;
  name: string;
  breed: string;
  species: 'dog' | 'cat' | 'bird' | 'rabbit' | 'hamster' | 'other';
  age: number;
  weight?: number;
  color?: string;
  photoUrl?: string;
  microchipId?: string;
  dateOfBirth: Date;
  medicalHistory?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Vaccination Management
export interface Vaccination {
  id: string;
  petId: string;
  userId: string;
  vaccineType: string;
  veterinarian?: string;
  clinic?: string;
  dateAdministered: Date;
  nextDueDate?: Date;
  notes?: string;
  certificateUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VaccinationSchedule {
  id: string;
  petId: string;
  vaccineType: string;
  dueDate: Date;
  reminderDaysBefore: number;
  isCompleted: boolean;
  completedDate?: Date;
  createdAt: Date;
}

// Health Records
export interface HealthRecord {
  id: string;
  petId: string;
  userId: string;
  type: 'vet_visit' | 'prescription' | 'diagnosis' | 'procedure' | 'lab_test';
  title: string;
  description: string;
  veterinarian?: string;
  clinic?: string;
  date: Date;
  attachments?: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Lost Pets
export interface LostPet {
  id: string;
  userId: string;
  petId?: string;
  petName: string;
  species: string;
  breed: string;
  description: string;
  photoUrl: string;
  lastSeenLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  lastSeenDate: Date;
  rewardAmount?: number;
  contactPhone: string;
  contactEmail: string;
  status: 'active' | 'found' | 'resolved';
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

// Adoption Listings
export interface AdoptionPet {
  id: string;
  name: string;
  age: number;
  breed: string;
  species: string;
  photoUrls: string[];
  description: string;
  temperament?: string;
  healthStatus: string;
  vaccinated: boolean;
  neutered: boolean;
  shelterName: string;
  shelterContact: string;
  location: string;
  adoptionFee?: number;
  status: 'available' | 'adopted' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

// Notifications
export interface NotificationSettings {
  userId: string;
  vaccinationReminders: boolean;
  vaccinationReminderDays: number;
  healthCheckReminders: boolean;
  appointmentReminders: boolean;
  lostPetAlerts: boolean;
  adoptionUpdates: boolean;
  pushNotificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;
}

export interface NotificationPayload {
  id: string;
  userId: string;
  type: 'vaccination' | 'health_check' | 'appointment' | 'lost_pet' | 'adoption';
  title: string;
  body: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
}

export interface AddPetFormData {
  name: string;
  breed: string;
  species: string;
  age: number;
  weight?: number;
  color?: string;
  dateOfBirth: Date;
  photoUrl?: string;
}

export interface AddVaccinationFormData {
  petId: string;
  vaccineType: string;
  dateAdministered: Date;
  veterinarian?: string;
  clinic?: string;
  nextDueDate?: Date;
  notes?: string;
}

export interface AddHealthRecordFormData {
  petId: string;
  type: string;
  title: string;
  description: string;
  veterinarian?: string;
  clinic?: string;
  date: Date;
  notes?: string;
}

export interface ReportLostPetFormData {
  petName: string;
  species: string;
  breed: string;
  description: string;
  photoUrl: string;
  lastSeenDate: Date;
  lastSeenLocation: string;
  latitude: number;
  longitude: number;
  rewardAmount?: number;
  contactPhone: string;
  contactEmail: string;
}

// Navigation
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  PetDetails: { petId: string };
  VaccinationDetails: { vaccinationId: string };
  HealthRecordDetails: { recordId: string };
  LostPetDetails: { lostPetId: string };
  AdoptionPetDetails: { petId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Pets: undefined;
  Vaccinations: undefined;
  Health: undefined;
  LostPets: undefined;
  Adoption: undefined;
  Profile: undefined;
};

// Dashboard Stats
export interface DashboardStats {
  totalPets: number;
  upcomingVaccinations: number;
  completedVaccinations: number;
  pendingHealthCheckups: number;
  activeLostPets: number;
}

// Location Data
export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface LocationAddress {
  street?: string;
  city: string;
  state: string;
  zipCode?: string;
  country: string;
}
