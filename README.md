# Pet World - Smart Pet Care & Vaccination Management App

A comprehensive React Native mobile application for managing pet health, tracking vaccinations, reporting lost pets, and exploring adoption listings.

## 🎯 Features

### 🐾 Core Features
- **Pet Management**: Add, edit, and manage multiple pets with photos and details
- **Vaccination Tracking**: Record vaccinations, set reminders for upcoming ones
- **Health Records**: Store vet visits, prescriptions, and medical history
- **Lost Pet Reporting**: Report lost pets with photos, location, and contact info
- **Adoption Listings**: Browse and search adoptable pets
- **User Authentication**: Secure email/password authentication with Firebase
- **Push Notifications**: Reminders for upcoming vaccinations and health checkups

### 📱 UI/UX Highlights
- Clean, modern Material Design interface
- Bottom tab navigation for easy access
- Loading states and empty states
- Form validation with user-friendly errors
- Search and filter functionality
- Image upload and camera integration

## 🏗️ Tech Stack

### Frontend
- **React Native** with Expo
- **React Navigation** for routing
- **TypeScript** for type safety
- **React Native Vector Icons** for UI icons
- **Expo Image Picker** for photos

### Backend & Storage
- **Firebase Authentication** for user management
- **Firebase Firestore** for real-time database
- **Firebase Storage** for image uploads
- **Firebase Cloud Messaging** for push notifications

### Development Tools
- **Expo CLI** for project management
- **Node.js** (v16+) for development

## 📋 Prerequisites

Before you begin, ensure you have:
- Node.js v16 or higher
- npm or yarn package manager
- Android Studio (for Android emulator) OR Xcode (for iOS simulator)
- Expo Go app installed on your phone (for testing)
- Firebase account with a project created

## 🚀 Quick Start

### 1. Clone the Repository
```bash
cd pet-world
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Setup Firebase

#### a. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Follow the setup wizard
4. Enable Firestore Database
5. Enable Storage
6. Enable Authentication (Email/Password)

#### b. Get Firebase Credentials
1. In Firebase Console, go to Project Settings
2. Copy your Web API credentials
3. Create `.env` file in project root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

#### c. Setup Firestore Rules
Go to Firestore Database → Rules and paste:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

#### d. Setup Storage Rules
Go to Storage → Rules and paste:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 4. Start the Development Server
```bash
npm start
# or
expo start
```

### 5. Run on Emulator/Device

**Android:**
```bash
npm run android
# or press 'a' in Expo CLI
```

**iOS:**
```bash
npm run ios
# or press 'i' in Expo CLI
```

**Physical Device:**
- Install Expo Go app
- Scan QR code from terminal
- App opens automatically

## 📁 Project Structure

```
pet-world/
├── src/
│   ├── screens/                 # All app screens
│   │   ├── auth/               # Login & Register
│   │   ├── home/               # Dashboard
│   │   ├── pets/               # Pet management
│   │   ├── vaccinations/       # Vaccination tracking
│   │   ├── health/             # Health records
│   │   ├── lost-pets/          # Lost pet reporting
│   │   └── adoption/           # Adoption listings
│   ├── components/             # Reusable components
│   │   ├── CustomButton.tsx
│   │   ├── PetCard.tsx
│   │   ├── VaccinationCard.tsx
│   │   └── LoadingSpinner.tsx
│   ├── services/               # Firebase & API services
│   │   ├── firebaseConfig.ts   # Firebase setup
│   │   ├── authService.ts      # Auth functions
│   │   ├── petService.ts       # Pet CRUD
│   │   ├── vaccinationService.ts
│   │   ├── healthService.ts
│   │   ├── lostPetService.ts
│   │   └── adoptionService.ts
│   ├── context/                # Global state
│   │   └── AuthContext.tsx
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript types
│   │   └── index.ts
│   ├── utils/                  # Utility functions
│   │   ├── colors.ts
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── validators.ts
│   ├── navigation/             # Navigation setup
│   │   └── types.ts
│   └── App.tsx                # Main app entry
├── app.json                    # Expo config
├── babel.config.js
├── tsconfig.json
├── package.json
├── .env.example               # Copy to .env
└── README.md                  # This file
```

## 🔧 Available Scripts

### Development
```bash
npm start          # Start Expo CLI
npm run android    # Run on Android emulator
npm run ios        # Run on iOS simulator
```

### Building
```bash
npm run build-android  # Build APK for Android
eas build --platform android  # Build via Expo (requires account)
```

## 📚 API Documentation

### Authentication Service
```typescript
authService.login({ email, password })
authService.register({ name, email, password })
authService.logout()
authService.getCurrentUser()
authService.resetPassword(email)
```

### Pet Service
```typescript
petService.createPet(userId, petData)
petService.getUserPets(userId)
petService.getPetById(petId)
petService.updatePet(petId, updates)
petService.deletePet(petId)
petService.uploadPetPhoto(petId, imageUri)
```

### Vaccination Service
```typescript
vaccinationService.createVaccination(userId, petId, data)
vaccinationService.getPetVaccinations(petId)
vaccinationService.getUpcomingVaccinations(userId)
vaccinationService.updateVaccination(vaccinationId, updates)
vaccinationService.deleteVaccination(vaccinationId)
```

### Health Service
```typescript
healthService.createHealthRecord(userId, petId, data)
healthService.getPetHealthRecords(petId)
healthService.updateHealthRecord(recordId, updates)
healthService.deleteHealthRecord(recordId)
healthService.uploadAttachment(recordId, fileUri)
```

### Lost Pet Service
```typescript
lostPetService.reportLostPet(userId, data)
lostPetService.getAllActiveLostPets()
lostPetService.getUserLostPets(userId)
lostPetService.updateLostPetStatus(petId, status)
lostPetService.uploadLostPetImage(imageUri)
```

### Adoption Service
```typescript
adoptionService.getAvailableAdoptionPets()
adoptionService.searchAdoptionPets(searchTerm)
adoptionService.filterAdoptionPetsBySpecies(species)
adoptionService.getRecentAdoptionPets()
```

## 🎨 Color Scheme

- **Primary**: #FF6B9D (Hot Pink)
- **Secondary**: #4ECDC4 (Teal)
- **Success**: #2ECC71 (Green)
- **Error**: #E74C3C (Red)
- **Warning**: #F39C12 (Orange)
- **Background**: #FFFFFF (White)
- **Surface**: #F5F5F5 (Light Gray)
- **Text**: #2C3E50 (Dark Blue)

## 🐛 Troubleshooting

### Firebase Connection Issues
- **Problem**: Can't connect to Firebase
- **Solution**: 
  1. Check `.env` file has correct credentials
  2. Verify Firebase project is active
  3. Check network connection
  4. Restart Expo CLI

### Image Upload Fails
- **Problem**: Error uploading pet photos
- **Solution**:
  1. Check Storage Bucket name in .env
  2. Verify Storage security rules allow writes
  3. Check file size (max 10MB)
  4. Clear app cache and retry

### Authentication Errors
- **Problem**: Login fails with "Firebase not initialized"
- **Solution**:
  1. Verify all Firebase credentials in .env
  2. Ensure Firebase project has Authentication enabled
  3. Check email/password are correct format
  4. Clear AsyncStorage: Use dev menu in Expo

### Emulator Issues
- **Problem**: App crashes on Android emulator
- **Solution**:
  1. Ensure emulator has Google Play Services
  2. Update Expo SDK: `expo upgrade`
  3. Clear cache: `expo start --clear`
  4. Try physical device with Expo Go

## 📖 User Guide

### First Time Setup
1. **Download & Install**: Install app on device
2. **Create Account**: Register with email and password
3. **Add Pet**: Tap "+" or "Add Pet" to create first pet
4. **Upload Photo**: Take or select pet photo
5. **Set Reminders**: Add vaccination dates and details
6. **Enable Notifications**: Allow push notifications for reminders

### Managing Pets
- Swipe left on pet card to delete
- Tap pet to view full details
- Edit pet info by tapping pencil icon
- Photos help identify pets quickly

### Tracking Vaccinations
- Add vaccination with date and clinic info
- Set next due date for automatic reminders
- Check off completed vaccinations
- View vaccination history anytime

### Reporting Lost Pet
- Tap "Report Lost Pet" button
- Add clear photos from different angles
- Provide detailed description and last seen location
- Include contact info (phone, email)
- Share link with community

### Browsing Adoptions
- Browse available pets by species
- Search by name or breed
- View detailed info and photos
- Contact shelter for adoption process

## 🤝 Contributing

Contributions are welcome! To contribute:
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙋 Support

For issues and questions:
1. Check Troubleshooting section
2. Review code comments
3. Check Firebase documentation
4. Open GitHub issue with details

## 🚀 Demo Features

### Ready for Hackathon Demo
✅ Complete user authentication flow
✅ Pet CRUD operations with image upload
✅ Vaccination tracking with reminders
✅ Lost pet reporting with photos and location
✅ Adoption listings and search
✅ Health records management
✅ Real-time database sync
✅ Responsive mobile UI
✅ Error handling and validation
✅ Loading and empty states

### Demo Script (2-3 minutes)
1. **Auth**: Show login/register flow
2. **Add Pet**: Upload pet photo and details
3. **Vaccinations**: Add vaccination with reminder
4. **Lost Pet**: Report lost pet with photo
5. **Adoption**: Browse and search adoptable pets
6. **Health**: Add health record and attachments

## 🎉 Deployment

### Build APK (Android)
```bash
eas build --platform android
# Download APK and distribute
```

### Publish via Expo
```bash
eas build --platform android --auto-submit
```

### Manual App Store Submission
Follow Expo documentation for TestFlight (iOS) or Play Store (Android) submission.

## 📞 Contact

For questions or suggestions about Pet World app, please open an issue or contact the development team.

---

**Happy Pet World-ing! 🐾**