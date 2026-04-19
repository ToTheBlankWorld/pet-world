import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Context and Hooks
import { AuthProvider, useAuth } from './context/AuthContext';

// Types
import {
  RootStackParamList,
  MainTabParamList,
  AuthStackParamList,
  SCREEN_NAMES,
  linking,
} from './navigation/types';

// Screens - Auth
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';

// Screens - Main
import DashboardScreen from './screens/home/DashboardScreen';
import PetListScreen from './screens/pets/PetListScreen';
import AddPetScreen from './screens/pets/AddPetScreen';
import VaccinationTrackingScreen from './screens/vaccinations/VaccinationTrackingScreen';
import LostPetsListScreen from './screens/lost-pets/LostPetsListScreen';
import AdoptionListingScreen from './screens/adoption/AdoptionListingScreen';

// Utils
import { colors } from './utils/colors';
import { SPACING, FONT_SIZES } from './utils/constants';

// Initialize Navigation
const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Default Navigation Options
const defaultNavigationOptions = {
  headerStyle: {
    backgroundColor: colors.primary,
  },
  headerTintColor: colors.white,
  headerTitleStyle: {
    fontWeight: '600' as const,
    fontSize: FONT_SIZES.lg,
  },
  headerShadowVisible: false,
  cardStyle: {
    backgroundColor: colors.background,
  },
};

/**
 * Auth Stack Navigator - For Login/Register flow
 * Shown when user is not authenticated
 */
const AuthStackNavigator: React.FC = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        ...defaultNavigationOptions,
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <AuthStack.Screen
        name={SCREEN_NAMES.LOGIN}
        component={LoginScreen}
        options={{
          title: 'Login',
          gestureEnabled: false,
        }}
      />
      <AuthStack.Screen
        name={SCREEN_NAMES.REGISTER}
        component={RegisterScreen}
        options={{
          title: 'Create Account',
          animationEnabled: true,
        }}
      />
    </AuthStack.Navigator>
  );
};

/**
 * Main Tab Navigator - For authenticated users
 * Contains all main app screens accessible from bottom tabs
 */
const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...defaultNavigationOptions,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: SPACING.xs,
          paddingTop: SPACING.xs,
          height: 70,
        },
        tabBarLabelStyle: {
          fontSize: FONT_SIZES.xs,
          fontWeight: '500',
          marginBottom: SPACING.xs,
        },
        headerShown: true,
        headerTitleAlign: 'left' as const,
        tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => {
          let iconName: string;
          const iconSize = 24;

          // Select icon based on tab route
          switch (route.name) {
            case SCREEN_NAMES.HOME:
              iconName = focused ? 'home' : 'home-outline';
              break;
            case SCREEN_NAMES.PETS:
              iconName = focused ? 'paw' : 'paw-outline';
              break;
            case SCREEN_NAMES.VACCINATIONS:
              iconName = focused ? 'medical' : 'medical-outline';
              break;
            case SCREEN_NAMES.HEALTH:
              iconName = focused ? 'heart' : 'heart-outline';
              break;
            case SCREEN_NAMES.LOST_PETS:
              iconName = focused ? 'search' : 'search-outline';
              break;
            case SCREEN_NAMES.ADOPTION:
              iconName = focused ? 'hand-left' : 'hand-left-outline';
              break;
            case SCREEN_NAMES.PROFILE:
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return (
            <Ionicons
              name={iconName as any}
              size={iconSize}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name={SCREEN_NAMES.HOME}
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          headerRight: () => (
            <Ionicons
              name="settings"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.PETS}
        component={PetListScreen}
        options={{
          title: 'My Pets',
          tabBarLabel: 'Pets',
          headerRight: () => (
            <Ionicons
              name="add-circle"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.VACCINATIONS}
        component={VaccinationTrackingScreen}
        options={{
          title: 'Vaccinations',
          tabBarLabel: 'Vaccines',
          headerRight: () => (
            <Ionicons
              name="add-circle"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.HEALTH}
        component={DashboardScreen}
        options={{
          title: 'Health Records',
          tabBarLabel: 'Health',
          headerRight: () => (
            <Ionicons
              name="add-circle"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.LOST_PETS}
        component={LostPetsListScreen}
        options={{
          title: 'Lost Pets',
          tabBarLabel: 'Lost',
          headerRight: () => (
            <Ionicons
              name="add-circle"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.ADOPTION}
        component={AdoptionListingScreen}
        options={{
          title: 'Adoptions',
          tabBarLabel: 'Adoption',
          headerRight: () => (
            <Ionicons
              name="filter"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.PROFILE}
        component={DashboardScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          headerRight: () => (
            <Ionicons
              name="log-out"
              size={24}
              color={colors.white}
              style={{ marginRight: SPACING.md }}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Root Navigator Component
 * Handles conditional rendering based on authentication state
 */
const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, error } = useAuth();

  // Show loading spinner while checking authentication state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
        <Text style={styles.loadingText}>Loading Pet World...</Text>
      </View>
    );
  }

  // Show error state if auth check failed
  if (error && !isAuthenticated) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons
          name="alert-circle"
          size={48}
          color={colors.error}
          style={styles.errorIcon}
        />
        <Text style={styles.errorTitle}>Unable to Load</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Text style={styles.errorHint}>Please restart the app</Text>
      </View>
    );
  }

  // Return appropriate navigator based on auth state
  return (
    <Stack.Navigator
      screenOptions={{
        ...defaultNavigationOptions,
        headerShown: false,
      }}
    >
      {!isAuthenticated ? (
        // Auth Stack - Show when user is not authenticated
        <Stack.Group
          screenOptions={{
            animationEnabled: false,
            headerShown: false,
          }}
        >
          <Stack.Screen
            name={SCREEN_NAMES.AUTH}
            component={AuthStackNavigator}
            options={{
              animationEnabled: false,
            }}
          />
        </Stack.Group>
      ) : (
        // Main Stack - Show when user is authenticated
        <Stack.Group
          screenOptions={{
            animationEnabled: false,
            headerShown: false,
          }}
        >
          <Stack.Screen
            name={SCREEN_NAMES.MAIN}
            component={MainTabNavigator}
            options={{
              animationEnabled: false,
            }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
};

/**
 * Error Boundary Component
 * Catches and handles errors globally
 */
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('=== Error Boundary Caught Error ===');
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('===================================');
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle"
            size={64}
            color={colors.error}
            style={styles.errorIcon}
          />
          <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
          <Text style={styles.errorMessage}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </Text>
          <Text style={styles.errorHint}>
            Please restart the application or contact support if the issue persists.
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

/**
 * Main App Component
 * Entry point of the Pet World application
 */
const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NavigationContainer
          linking={linking}
          fallback={
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color={colors.primary}
              />
              <Text style={styles.loadingText}>Initializing...</Text>
            </View>
          }
        >
          <RootNavigator />
          <StatusBar
            barStyle="light-content"
            backgroundColor={colors.primary}
          />
        </NavigationContainer>
      </AuthProvider>
    </ErrorBoundary>
  );
};

// Styles
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: SPACING.lg,
    fontSize: FONT_SIZES.md,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: SPACING.lg,
  },
  errorIcon: {
    marginBottom: SPACING.lg,
  },
  errorTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: FONT_SIZES.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  errorHint: {
    fontSize: FONT_SIZES.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default App;
