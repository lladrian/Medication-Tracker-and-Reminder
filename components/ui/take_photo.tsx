import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

interface ExpoCameraButtonProps {
  onImageCaptured: (imageUri: string) => void;
  buttonText?: string;
  className?: string;
}

const ExpoCameraButton: React.FC<ExpoCameraButtonProps> = ({
  onImageCaptured,
  buttonText = 'Take Photo',
  className = '',
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleTakePhoto = async () => {
    setIsLoading(true);

    try {
      // Request camera permissions - THIS IS FROM expo-image-picker, NOT expo-camera
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!cameraPermission.granted) {
        Alert.alert(
          'Camera Permission Required',
          'Please allow camera access to take photos.',
          [{ text: 'OK' }]
        );
        setIsLoading(false);
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        onImageCaptured(imageUri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleTakePhoto}
      disabled={isLoading}
      className={`w-full bg-green-600 rounded-xl items-center ${className}`}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <View className="flex-row items-center space-x-3">
          <ActivityIndicator color="white" size="small" />
          <Text className="text-white font-bold text-lg">Taking Photo...</Text>
        </View>
      ) : (
        <View className="flex-row items-center space-x-3">
          <Camera color="white" size={22} />
          <Text className="text-white font-bold text-lg"> {buttonText}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ExpoCameraButton;