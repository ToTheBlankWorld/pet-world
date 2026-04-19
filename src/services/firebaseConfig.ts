import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getMessaging, getToken } from 'firebase/messaging';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyDemoKeyForPetWorldApp12345',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'petworld-demo.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'petworld-demo',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'petworld-demo.appspot.com',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:123456789:web:abcdef123456',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Set persistence for auth
try {
  setPersistence(auth, browserLocalPersistence);
} catch (error) {
  console.log('Persistence setting not available in this environment');
}

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);

// Initialize Cloud Messaging and get a reference to the service
let messaging: any = null;
try {
  messaging = getMessaging(app);
} catch (error) {
  console.log('Messaging not available in this environment');
}
export { messaging };

// Firebase collection names
export const COLLECTIONS = {
  USERS: 'users',
  PETS: 'pets',
  VACCINATIONS: 'vaccinations',
  HEALTH_RECORDS: 'healthRecords',
  LOST_PETS: 'lostPets',
  ADOPTIONS: 'adoptions',
  NOTIFICATIONS: 'notifications',
  NOTIFICATION_SETTINGS: 'notificationSettings',
  REMINDERS: 'reminders',
};

// Storage paths
export const STORAGE_PATHS = {
  USER_AVATARS: 'users/avatars',
  PET_PHOTOS: 'pets/photos',
  HEALTH_RECORDS: 'healthRecords/attachments',
  LOST_PET_PHOTOS: 'lostPets/photos',
  ADOPTION_PHOTOS: 'adoptions/photos',
};

// Firebase helper functions
export const getStoragePath = (folder: string, fileName: string): string => {
  return `${folder}/${fileName}`;
};

export const getUserDocPath = (userId: string): string => {
  return `${COLLECTIONS.USERS}/${userId}`;
};

export const getPetDocPath = (userId: string, petId: string): string => {
  return `${COLLECTIONS.USERS}/${userId}/pets/${petId}`;
};

export const getVaccinationDocPath = (userId: string, vaccinationId: string): string => {
  return `${COLLECTIONS.USERS}/${userId}/vaccinations/${vaccinationId}`;
};

export const getHealthRecordDocPath = (userId: string, recordId: string): string => {
  return `${COLLECTIONS.USERS}/${userId}/healthRecords/${recordId}`;
};

export default app;
