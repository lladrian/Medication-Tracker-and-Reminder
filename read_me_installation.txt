npx create-expo-app medication_tracker

npx expo install nativewind react-native-reanimated@~3.17.4 react-native-safe-area-context@5.4.0
npx expo install --dev tailwindcss@^3.4.17 prettier-plugin-tailwindcss@^0.5.11
npx tailwindcss init

npx expo install react-native-reanimated

npx expo install expo-sqlite
npx expo install expo-image-picker
npx expo install expo-file-system

npm install lucide-react-native
npm install react-native-image-picker

npx expo install expo-image-picker

npx expo prebuild
cd android
./gradlew clean
./gradlew assembleRelease

# For permissions on Android, add to android/app/src/main/AndroidManifest.xml:
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<!-- For Android 13+ -->
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

