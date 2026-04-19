// Color Palette
export const COLORS = {
  primary: '#FF6B9D',
  primaryLight: '#FFB3D9',
  primaryDark: '#E63384',
  secondary: '#4ECDC4',
  success: '#2ECC71',
  error: '#E74C3C',
  warning: '#F39C12',
  info: '#3498DB',
  background: '#FFFFFF',
  backgroundLight: '#F8F9FA',
  surface: '#F5F5F5',
  border: '#E0E0E0',
  text: '#2C3E50',
  textLight: '#7F8C8D',
  textLighter: '#BDC3C7',
  disabled: '#ECEDEE',
  overlay: 'rgba(0, 0, 0, 0.5)',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border Radius
export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

// Font Sizes
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Pet Types
export const PET_TYPES = [
  { label: 'Dog', value: 'dog', icon: '🐕' },
  { label: 'Cat', value: 'cat', icon: '🐱' },
  { label: 'Rabbit', value: 'rabbit', icon: '🐰' },
  { label: 'Bird', value: 'bird', icon: '🐦' },
  { label: 'Hamster', value: 'hamster', icon: '🐹' },
  { label: 'Other', value: 'other', icon: '🐾' },
];

// Vaccination Types
export const VACCINATION_TYPES = [
  'Rabies',
  'DHPP (Distemper)',
  'FVRCP (Feline)',
  'Bordetella',
  'Leptospirosis',
  'Lyme',
  'FeLV (Feline Leukemia)',
  'FIV (Feline Immunodeficiency)',
  'FVRCP (Feline)',
  'Other',
];

// Health Record Types
export const HEALTH_RECORD_TYPES = [
  { label: 'Vet Visit', value: 'vet_visit' },
  { label: 'Prescription', value: 'prescription' },
  { label: 'Diagnosis', value: 'diagnosis' },
  { label: 'Procedure', value: 'procedure' },
  { label: 'Lab Test', value: 'lab_test' },
  { label: 'Other', value: 'other' },
];

// Lost Pet Status
export const LOST_PET_STATUS = [
  { label: 'Active', value: 'active', color: COLORS.warning },
  { label: 'Found', value: 'found', color: COLORS.success },
  { label: 'Resolved', value: 'resolved', color: COLORS.info },
];

// Adoption Status
export const ADOPTION_STATUS = [
  { label: 'Available', value: 'available' },
  { label: 'Adopted', value: 'adopted' },
  { label: 'Pending', value: 'pending' },
];

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection error. Please try again.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 6 characters.',
  PASSWORDS_NOT_MATCH: 'Passwords do not match.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  INVALID_FILE: 'Invalid file format. Please use JPEG, PNG, or GIF.',
  FILE_TOO_LARGE: 'File size exceeds 5MB limit.',
  UPLOAD_FAILED: 'Failed to upload file. Please try again.',
  LOGIN_FAILED: 'Invalid email or password.',
  REGISTER_FAILED: 'Registration failed. Please try again.',
  LOGOUT_FAILED: 'Logout failed. Please try again.',
  FETCH_DATA_FAILED: 'Failed to fetch data. Please try again.',
  ADD_PET_FAILED: 'Failed to add pet. Please try again.',
  UPDATE_PET_FAILED: 'Failed to update pet. Please try again.',
  DELETE_PET_FAILED: 'Failed to delete pet. Please try again.',
  ADD_VACCINATION_FAILED: 'Failed to add vaccination. Please try again.',
  UPDATE_VACCINATION_FAILED: 'Failed to update vaccination. Please try again.',
  DELETE_VACCINATION_FAILED: 'Failed to delete vaccination. Please try again.',
  ADD_HEALTH_RECORD_FAILED: 'Failed to add health record. Please try again.',
  UPDATE_HEALTH_RECORD_FAILED: 'Failed to update health record. Please try again.',
  DELETE_HEALTH_RECORD_FAILED: 'Failed to delete health record. Please try again.',
  REPORT_LOST_PET_FAILED: 'Failed to report lost pet. Please try again.',
  LOCATION_PERMISSION_DENIED: 'Location permission denied. Please enable it in settings.',
  CAMERA_PERMISSION_DENIED: 'Camera permission denied. Please enable it in settings.',
  PHOTO_LIBRARY_PERMISSION_DENIED: 'Photo library permission denied. Please enable it in settings.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Logged in successfully.',
  REGISTER_SUCCESS: 'Account created successfully.',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  PET_ADDED: 'Pet added successfully.',
  PET_UPDATED: 'Pet updated successfully.',
  PET_DELETED: 'Pet deleted successfully.',
  VACCINATION_ADDED: 'Vaccination added successfully.',
  VACCINATION_UPDATED: 'Vaccination updated successfully.',
  VACCINATION_DELETED: 'Vaccination deleted successfully.',
  HEALTH_RECORD_ADDED: 'Health record added successfully.',
  HEALTH_RECORD_UPDATED: 'Health record updated successfully.',
  HEALTH_RECORD_DELETED: 'Health record deleted successfully.',
  LOST_PET_REPORTED: 'Lost pet reported successfully.',
  LOST_PET_MARKED_FOUND: 'Pet marked as found.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  NOTIFICATION_ENABLED: 'Notifications enabled.',
  NOTIFICATION_DISABLED: 'Notifications disabled.',
  SETTINGS_SAVED: 'Settings saved successfully.',
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  DISPLAY_WITH_TIME: 'MMM d, yyyy h:mm a',
  INPUT: 'yyyy-MM-dd',
  API: 'yyyy-MM-dd\'T\'HH:mm:ss.SSSxxx',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 50,
};

// Reminder Days
export const REMINDER_DAYS_OPTIONS = [
  { label: '1 day before', value: 1 },
  { label: '3 days before', value: 3 },
  { label: '7 days before', value: 7 },
  { label: '14 days before', value: 14 },
  { label: '30 days before', value: 30 },
];

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  VERIFY_EMAIL: '/auth/verify-email',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  GET_PROFILE: '/users/profile',
  UPDATE_PROFILE: '/users/profile',
  CHANGE_PASSWORD: '/users/change-password',

  // Pets
  GET_PETS: '/pets',
  GET_PET: '/pets/:id',
  CREATE_PET: '/pets',
  UPDATE_PET: '/pets/:id',
  DELETE_PET: '/pets/:id',
  UPLOAD_PET_PHOTO: '/pets/:id/photo',

  // Vaccinations
  GET_VACCINATIONS: '/vaccinations',
  GET_PET_VACCINATIONS: '/pets/:petId/vaccinations',
  GET_VACCINATION: '/vaccinations/:id',
  CREATE_VACCINATION: '/vaccinations',
  UPDATE_VACCINATION: '/vaccinations/:id',
  DELETE_VACCINATION: '/vaccinations/:id',

  // Health Records
  GET_HEALTH_RECORDS: '/health-records',
  GET_PET_HEALTH_RECORDS: '/pets/:petId/health-records',
  GET_HEALTH_RECORD: '/health-records/:id',
  CREATE_HEALTH_RECORD: '/health-records',
  UPDATE_HEALTH_RECORD: '/health-records/:id',
  DELETE_HEALTH_RECORD: '/health-records/:id',

  // Lost Pets
  GET_LOST_PETS: '/lost-pets',
  GET_LOST_PET: '/lost-pets/:id',
  CREATE_LOST_PET: '/lost-pets',
  UPDATE_LOST_PET: '/lost-pets/:id',
  DELETE_LOST_PET: '/lost-pets/:id',
  SEARCH_LOST_PETS: '/lost-pets/search',

  // Adoptions
  GET_ADOPTIONS: '/adoptions',
  GET_ADOPTION: '/adoptions/:id',
  SEARCH_ADOPTIONS: '/adoptions/search',

  // Notifications
  GET_NOTIFICATIONS: '/notifications',
  MARK_NOTIFICATION_READ: '/notifications/:id/read',
  GET_NOTIFICATION_SETTINGS: '/notification-settings',
  UPDATE_NOTIFICATION_SETTINGS: '/notification-settings',

  // Search
  SEARCH: '/search',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  VACCINATION_REMINDER: 'vaccination_reminder',
  HEALTH_CHECK_REMINDER: 'health_check_reminder',
  APPOINTMENT_REMINDER: 'appointment_reminder',
  LOST_PET_ALERT: 'lost_pet_alert',
  ADOPTION_UPDATE: 'adoption_update',
  GENERAL_INFO: 'general_info',
};

// UI Text
export const UI_TEXT = {
  LOADING: 'Loading...',
  NO_DATA: 'No data available',
  NO_PETS: 'No pets added yet. Add your first pet!',
  NO_VACCINATIONS: 'No vaccinations recorded. Add one now!',
  NO_HEALTH_RECORDS: 'No health records available.',
  NO_LOST_PETS: 'No lost pets reported yet.',
  NO_ADOPTIONS: 'No pets available for adoption.',
  TRY_AGAIN: 'Try Again',
  CONFIRM: 'Confirm',
  CANCEL: 'Cancel',
  DELETE: 'Delete',
  EDIT: 'Edit',
  ADD: 'Add',
  SAVE: 'Save',
  UPDATE: 'Update',
  BACK: 'Back',
  NEXT: 'Next',
  PREVIOUS: 'Previous',
  SUBMIT: 'Submit',
  LOGOUT: 'Logout',
  SETTINGS: 'Settings',
  HELP: 'Help',
  ABOUT: 'About',
};

// Animation Durations (in ms)
export const ANIMATION_DURATIONS = {
  SHORT: 200,
  MEDIUM: 300,
  LONG: 500,
  EXTRA_LONG: 1000,
};

// Input Validation Rules
export const VALIDATION_RULES = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[\d\s\-\+\(\)]+$/,
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_MAX_LENGTH: 128,
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 100,
  FILE_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_FORMATS: ['image/jpeg', 'image/png', 'image/gif'],
};

// Common Age Range
export const AGE_RANGE = {
  MIN: 0,
  MAX: 50,
};

// Weight Range (in kg)
export const WEIGHT_RANGE = {
  MIN: 0.1,
  MAX: 100,
};

// Tab Navigation Labels
export const TAB_LABELS = {
  HOME: 'Home',
  PETS: 'Pets',
  VACCINATIONS: 'Vaccines',
  HEALTH: 'Health',
  LOST_PETS: 'Lost',
  ADOPTION: 'Adoption',
  PROFILE: 'Profile',
};

// Reminder Status
export const REMINDER_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
  UPCOMING: 'upcoming',
};
