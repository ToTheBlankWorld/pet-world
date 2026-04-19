import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  updateEmail,
  updatePassword,
  Auth,
  User as FirebaseUser,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../types';

// Firebase Configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || '',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || '',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Auth Service
export const authService = {
  // Register new user
  register: async (request: RegisterRequest): Promise<AuthResponse> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        request.email,
        request.password
      );

      const firebaseUser = userCredential.user;

      // Update profile
      await updateProfile(firebaseUser, {
        displayName: request.name,
      });

      // Create user document in Firestore
      const userDoc: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email || '',
        name: request.name,
        phone: request.phone,
        avatar: firebaseUser.photoURL || undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), userDoc);

      // Save token
      const token = await firebaseUser.getIdToken();
      await AsyncStorage.setItem('authToken', token);

      return {
        user: userDoc,
        token,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  },

  // Login user
  login: async (request: LoginRequest): Promise<AuthResponse> => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        request.email,
        request.password
      );

      const firebaseUser = userCredential.user;

      // Get user document from Firestore
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        throw new Error('User profile not found');
      }

      const user = userDocSnap.data() as User;

      // Save token
      const token = await firebaseUser.getIdToken();
      await AsyncStorage.setItem('authToken', token);

      return {
        user,
        token,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  // Logout user
  logout: async (): Promise<void> => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('refreshToken');
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  },

  // Get current user
  getCurrentUser: async (): Promise<User | null> => {
    return new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        unsubscribe();

        if (firebaseUser) {
          try {
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            const userDocSnap = await getDoc(userDocRef);

            if (userDocSnap.exists()) {
              const user = userDocSnap.data() as User;
              resolve(user);
            } else {
              resolve(null);
            }
          } catch (error) {
            reject(error);
          }
        } else {
          resolve(null);
        }
      }, reject);
    });
  },

  // Check if user is authenticated
  isAuthenticated: async (): Promise<boolean> => {
    const token = await AsyncStorage.getItem('authToken');
    return !!token && !!auth.currentUser;
  },

  // Get ID token
  getIdToken: async (): Promise<string | null> => {
    try {
      if (auth.currentUser) {
        return await auth.currentUser.getIdToken();
      }
      return await AsyncStorage.getItem('authToken');
    } catch (error) {
      console.error('Error getting ID token:', error);
      return null;
    }
  },

  // Send password reset email
  resetPassword: async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send password reset email');
    }
  },

  // Update user profile
  updateProfile: async (userId: string, updates: Partial<User>): Promise<void> => {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        throw new Error('No authenticated user');
      }

      // Update Firebase Auth profile
      if (updates.name) {
        await updateProfile(firebaseUser, { displayName: updates.name });
      }

      if (updates.avatar) {
        await updateProfile(firebaseUser, { photoURL: updates.avatar });
      }

      // Update Firestore document
      const userDocRef = doc(db, 'users', userId);
      await updateDoc(userDocRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update profile');
    }
  },

  // Update email
  updateUserEmail: async (newEmail: string): Promise<void> => {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        throw new Error('No authenticated user');
      }

      await updateEmail(firebaseUser, newEmail);

      // Update Firestore
      if (firebaseUser.uid) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        await updateDoc(userDocRef, {
          email: newEmail,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update email');
    }
  },

  // Update password
  updateUserPassword: async (newPassword: string): Promise<void> => {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        throw new Error('No authenticated user');
      }

      await updatePassword(firebaseUser, newPassword);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update password');
    }
  },

  // Delete user account
  deleteAccount: async (userId: string): Promise<void> => {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        throw new Error('No authenticated user');
      }

      // Delete Firestore document
      const userDocRef = doc(db, 'users', userId);
      await updateDoc(userDocRef, {
        deletedAt: serverTimestamp(),
        isActive: false,
      });

      // Delete Firebase Auth user
      await firebaseUser.delete();

      // Clear local storage
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('refreshToken');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete account');
    }
  },

  // Verify email
  sendEmailVerification: async (): Promise<void> => {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) {
        throw new Error('No authenticated user');
      }

      // Note: sendEmailVerification is not available in React Native
      // This would need a custom implementation or backend service
      console.log('Email verification would be sent to:', firebaseUser.email);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send verification email');
    }
  },

  // Get auth instance
  getAuth: (): Auth => {
    return auth;
  },

  // Get current Firebase user
  getCurrentFirebaseUser: (): FirebaseUser | null => {
    return auth.currentUser;
  },

  // Listen to auth state changes
  onAuthStateChanged: (callback: (user: User | null) => void): (() => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const user = userDocSnap.data() as User;
            callback(user);
          } else {
            callback(null);
          }
        } catch (error) {
          console.error('Error fetching user:', error);
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  },
};

export default authService;
