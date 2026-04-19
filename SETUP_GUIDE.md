# Pet World - Complete Setup Guide

## 🎯 Objective
Get Pet World (React Native mobile app) running on your machine for development, testing, and deployment.

## ⚙️ Prerequisites

### Required Software
- **Node.js**: v16.0.0 or higher ([Download](https://nodejs.org))
- **npm**: v7.0.0+ or **yarn**: v1.22.0+ (comes with Node.js)
- **Git**: For version control ([Download](https://git-scm.com))
- **Expo CLI**: `npm install -g expo-cli`

### For Android Development
- **Android Studio**: Latest version ([Download](https://developer.android.com/studio))
- **Java Development Kit (JDK)**: 11 or higher
- **Android SDK**: API level 21+ (installed via Android Studio)

### For iOS Development (macOS only)
- **Xcode**: Latest version from App Store
- **CocoaPods**: `sudo gem install cocoapods`
- **iOS Deployment Target**: 11.0 or higher

### For Testing
- **Expo Go App**: Install on physical Android/iOS device
- OR **Android Emulator**: Configured in Android Studio
- OR **iOS Simulator**: Available on macOS with Xcode

### Optional
- **VS Code**: Recommended editor ([Download](https://code.visualstudio.com))
- **Postman**: For API testing
- **Firebase CLI**: `npm install -g firebase-tools`

## 📦 Step 1: Project Setup

### 1.1 Clone or Download Project
```bash
# Navigate to where you want to store the project
cd ~/Projects
# or extract the downloaded zip file
```

### 1.2 Navigate to Project Directory
```bash
cd pet-world
```

### 1.3 Install Node.js Dependencies
```bash
# Using npm
npm install

# OR using yarn
yarn install
```

Wait for installation to complete (takes 2-5 minutes depending on internet speed).

## 🔐 Step 2: Firebase Setup

### 2.1 Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **Create a project**
3. Enter "Pet World" as project name
4. Click **Create project**
5. Wait for project creation to complete

### 2.2 Enable Firebase Services

#### Authentication
1. In Firebase Console, go to **Authentication** (left menu)
2. Click **Get Started**
3. Click **Email/Password** provider
4. Toggle **Enable** to ON
5. Click **Save**

#### Firestore Database
1. Go to **Firestore Database** (left menu)
2. Click **Create database**
3. Select **Start in production mode**
4. Choose location closest to you
5. Click **Create**

#### Cloud Storage
1. Go to **Storage** (left menu)
2. Click **Get Started**
3. Accept the default security rules
4. Choose default location
5. Click **Done**

### 2.3 Configure Security Rules

#### Firestore Rules
1. In Firestore Database, go to **Rules** tab
2. Replace all content with:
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
3. Click **Publish**

#### Storage Rules
1. In Storage, go to **Rules** tab
2. Replace all content with:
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
3. Click **Publish**

### 2.4 Get Firebase Credentials
1. In Firebase Console, go to **Project Settings** (gear icon)
2. Click **General** tab
3. Scroll down to "Your apps" section
4. Click **</> (Web)**
5. Enter app nickname "Pet World Web"
6. Click **Register app**
7. Copy the entire config object that appears

### 2.5 Create .env File
1. In project root (pet-world folder), create new file: `.env`
2. Open `.env.example` as reference
3. Copy content from `.env.example` to `.env`
4. Replace placeholder values with your Firebase config:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_FROM_FIREBASE
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
```

**IMPORTANT**: Never commit `.env` to version control!

## 📱 Step 3: Configure Emulator/Device

### Option A: Android Emulator

#### Create Virtual Device
1. Open **Android Studio**
2. Go to **Tools** → **Device Manager**
3. Click **Create device**
4. Select **Pixel 5** (recommended)
5. Select API level **33 or higher**
6. Click **Next** → **Finish**
7. Click play button to start emulator

#### Start Emulator from Command Line
```bash
# List available devices
emulator -list-avds

# Start specific device
emulator -avd Pixel_5_API_33
```

### Option B: iOS Simulator (macOS only)

#### Open Simulator
```bash
open -a Simulator
```

#### Select Device
1. In Simulator menu: **Hardware** → **Device** → **iPhone 14 Pro** (or your choice)

### Option C: Physical Device

#### Android
1. Enable Developer Mode: Settings → About Phone → tap Build Number 7 times
2. Enable USB Debugging: Settings → Developer options → USB Debugging ON
3. Connect via USB cable
4. Accept USB debugging prompt on device

#### iOS
1. Connect iPhone via USB cable
2. Trust the computer when prompted
3. Make sure device has iOS 11.0 or higher

## 🚀 Step 4: Run the App

### 4.1 Start Development Server
```bash
# Option 1: Using npm
npm start

# Option 2: Using Expo CLI
expo start

# Option 3: With clear cache (if having issues)
expo start --clear
```

You should see a QR code in terminal.

### 4.2 Choose Platform

#### Android Emulator
```bash
# In terminal where npm start is running, press: a
# OR run in separate terminal:
npm run android
```

#### iOS Simulator (macOS)
```bash
# In terminal where npm start is running, press: i
# OR run in separate terminal:
npm run ios
```

#### Physical Device (using Expo Go)
1. Install **Expo Go** app from Play Store (Android) or App Store (iOS)
2. In terminal, scan QR code with device camera
3. App opens automatically in Expo Go

#### Web (Testing only)
```bash
# In terminal where npm start is running, press: w
# OR run in separate terminal:
npm run web
```

### 4.3 Verify App is Running
- You should see Pet World app load
- Try **Register** to create test account
- Verify Firebase connection works

## 🛠️ Step 5: Development Workflow

### Project Structure
```
pet-world/
├── src/
│   ├── screens/          # App screens
│   ├── components/       # Reusable components
│   ├── services/         # Firebase & API services
│   ├── hooks/           # Custom React hooks
│   ├── context/         # Global state
│   ├── utils/           # Helper functions
│   ├── types/           # TypeScript definitions
│   └── App.tsx          # Main entry point
├── app.json             # Expo configuration
├── package.json         # Dependencies
├── .env                 # Environment variables
└── README.md            # Documentation
```

### Making Changes
1. Edit files in `src/` directory
2. Save file (hot reload happens automatically)
3. Changes reflect in app immediately
4. If issues, restart: Press `r` in terminal or `Ctrl+Shift+R`

### Debugging
```bash
# Open debugger
expo start --dev-client

# Or use React Native debugger
npm install -g react-native-debugger
react-native-debugger
```

## 📦 Step 6: Building for Deployment

### Build APK (Android)

#### Option 1: Using Expo (Recommended)
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account (create if needed)
eas login

# Build APK
eas build --platform android

# Download APK from Expo dashboard
# Install on device: adb install path/to/app.apk
```

#### Option 2: Manual Build
```bash
# Eject from Expo (one-way operation)
expo eject

# Build APK using Gradle
cd android
./gradlew assembleRelease
cd ..

# APK location: android/app/build/outputs/apk/release/app-release.apk
```

### Build IPA (iOS)

#### Using Expo
```bash
eas build --platform ios

# Download from Expo dashboard
# Use Xcode to install on device or simulator
```

### Upload to App Store

#### Android Play Store
1. Create Play Developer account ($25 one-time)
2. Go to [Play Console](https://play.console.google.com)
3. Create new app
4. Upload APK via Internal Testing → Upload APK

#### iOS App Store
1. Create Apple Developer account ($99/year)
2. Go to [App Store Connect](https://appstoreconnect.apple.com)
3. Create new app
4. Build in Xcode: Product → Archive
5. Submit for review

## ✅ Step 7: Verify Installation

### Checklist
- [ ] Node.js installed: `node -v`
- [ ] npm installed: `npm -v`
- [ ] Expo CLI installed: `expo --version`
- [ ] Project dependencies installed: `npm install` completed
- [ ] `.env` file created with Firebase credentials
- [ ] Firebase project created and rules configured
- [ ] Emulator/device set up and running
- [ ] App starts without errors: `npm start`
- [ ] Can register and login
- [ ] Can add pet (tests Firebase connection)

### Test Firebase Connection
1. Register new account in app
2. Try adding a pet
3. Go to Firebase Console → Firestore Database
4. Check if new user and pet documents appear
5. If yes, Firebase is working! ✅

## 🐛 Troubleshooting

### "Cannot find expo"
```bash
npm install -g expo-cli
export PATH=$PATH:~/.npm/_npx
```

### "Firebase not initialized"
- Check `.env` file exists and has all Firebase credentials
- Verify credentials are correct (copy-paste from Firebase Console)
- Restart development server: `npm start --clear`

### "Module not found" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm start --clear
```

### App crashes on startup
```bash
# Clear Expo cache
expo start --clear

# Or on physical device, uninstall and reinstall
adb uninstall com.petworld.app
```

### Emulator/Simulator won't connect
```bash
# Restart metro bundler
Press Ctrl+C in terminal
npm start

# On Android, reset network
adb shell cmd net connectivity airplane-mode enable
adb shell cmd net connectivity airplane-mode disable
```

### Can't upload images
1. Check Firebase Storage bucket name in `.env`
2. Verify Storage rules allow writes (step 2.3)
3. Check file size < 10MB
4. Check device has storage space

### Android Build Fails
```bash
# Clean and rebuild
cd android
./gradlew clean
./gradlew assembleRelease
cd ..
```

### iOS Build Fails (macOS)
```bash
# Clean Xcode build
xcode-select --reset
cd ios
pod repo update
pod install
cd ..
npm start -- --clear
```

## 📚 Useful Commands

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web

# Build Android APK
npm run build-android

# Clear cache and reinstall
rm -rf node_modules && npm install && npm start --clear

# Check for errors
npm run lint

# Format code
npm run format

# Test build locally
expo start --dev-client
```

## 🎓 Learning Resources

- **React Native**: https://reactnative.dev
- **React Navigation**: https://reactnavigation.org
- **Firebase Docs**: https://firebase.google.com/docs
- **Expo Docs**: https://docs.expo.dev
- **TypeScript**: https://www.typescriptlang.org

## 🆘 Getting Help

If stuck:
1. Check this guide's Troubleshooting section
2. Read error message carefully (usually tells you what's wrong)
3. Check Firebase Console for errors
4. Try `npm start --clear` to reset everything
5. Search error message on Google/Stack Overflow
6. Check official documentation
7. Open GitHub issue with error details

## 📝 Next Steps

1. ✅ Complete this setup guide
2. ✅ Run app successfully
3. Read `README.md` for feature overview
4. Explore code in `src/` directory
5. Try adding pet to test app
6. Customize colors in `src/utils/colors.ts`
7. Deploy to app store (optional)

## 🎉 Success!

If app is running without errors, you're ready to:
- ✅ Develop new features
- ✅ Test the app
- ✅ Build and deploy
- ✅ Share with friends!

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready ✅