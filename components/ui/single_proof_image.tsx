import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Image,
  ScrollView,
  Dimensions,
  FlatList,
} from 'react-native';
import { X, ChevronLeft, ChevronRight } from 'lucide-react-native';

interface ProofImageGallerySingleProps {
  imageUrl?: string | string[]; // Can be string or array of strings
  placeholder?: string;
  editable?: boolean;
  onImageChange?: (imageUrl: string | string[] | null) => void; // For editing mode
}

const ProofImageGallerySingle: React.FC<ProofImageGallerySingleProps> = ({
  imageUrl,
  placeholder = 'No image selected',
  editable = true,
  onImageChange,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);
  const [imageArray, setImageArray] = useState<string[]>([]);
  const { width: screenWidth } = Dimensions.get('window');
  const DEFAULT_PILL_IMAGE = "https://cdn-icons-png.flaticon.com/512/2785/2785482.png";

  // Parse imageUrl to array
  useEffect(() => {
    if (!imageUrl) {
      setImageArray([]);
      return;
    }

    if (typeof imageUrl === 'string') {
      try {
        // Check if it's a JSON string array
        const parsed = JSON.parse(imageUrl);
        if (Array.isArray(parsed)) {
          setImageArray(parsed);
        } else {
          // Single image string
          setImageArray([imageUrl]);
        }
      } catch (e) {
        // Not JSON, treat as single image URL
        setImageArray([imageUrl]);
      }
    } else if (Array.isArray(imageUrl)) {
      setImageArray(imageUrl);
    } else {
      setImageArray([]);
    }
  }, [imageUrl]);

  const openFullscreen = (index: number = 0) => {
    if (imageArray.length > 0) {
      setSelectedImageIndex(index);
      setFullscreenVisible(true);
    }
  };

  const closeFullscreen = () => {
    setFullscreenVisible(false);
    setSelectedImageIndex(null);
  };

  const goToNext = () => {
    if (selectedImageIndex !== null && selectedImageIndex < imageArray.length - 1) {
      setSelectedImageIndex(selectedImageIndex + 1);
    }
  };

  const goToPrev = () => {
    if (selectedImageIndex !== null && selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  const handleClearImage = () => {
    if (onImageChange) {
      onImageChange(null);
    }
  };

  const handleSelectImage = () => {
    if (onImageChange) {
      const newImageUrl = "file:///data/user/0/host.exp.exponent/cache/ImagePicker/new-image.jpeg";
      onImageChange(newImageUrl);
    }
  };

  // Get current image for display
  const getDisplayImage = () => {
    if (imageArray.length === 0) {
      return null;
    }
    return imageArray[0]; // Show first image in thumbnail view
  };

  const displayImage = getDisplayImage();

  return (
    <View className="w-full">
      {/* Main Image Display */}
      <View className="relative">
        {displayImage ? (
          <View>
            <TouchableOpacity
              onPress={() => openFullscreen(0)}
              activeOpacity={0.7}
              className="w-full aspect-square rounded-xl overflow-hidden"
            >
              <Image
                source={{ uri: displayImage }}
                className="w-full h-full"
                resizeMode="cover"
              />
              {imageArray.length > 1 && (
                <View className="absolute top-3 right-3 bg-black/60 px-2 py-1 rounded-full">
                  <Text className="text-white text-xs font-medium">
                    +{imageArray.length - 1}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            
            {imageArray.length > 1 && (
              <View className="mt-2">
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row space-x-2">
                    {imageArray.slice(1).map((url, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() => openFullscreen(index + 1)}
                        className="w-16 h-16 rounded-lg overflow-hidden"
                        activeOpacity={0.7}
                      >
                        <Image
                          source={{ uri: url }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}
          </View>
        ) : (
          <View className="w-full aspect-square border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 items-center justify-center">
            <Image
              source={{ uri: DEFAULT_PILL_IMAGE }}
              className="w-24 h-24 opacity-30"
              resizeMode="contain"
            />
            {editable && (
              <Text className="text-gray-400 text-sm mt-2">
                {placeholder}
              </Text>
            )}
          </View>
        )}

        {editable && (
          <View className="flex-row justify-center mt-3 space-x-3">
            {displayImage ? (
              <>
                <TouchableOpacity
                  onPress={handleSelectImage}
                  className="bg-blue-500 px-4 py-2 rounded-lg flex-row items-center"
                >
                  <Text className="text-white font-medium">Change</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleClearImage}
                  className="bg-red-500 px-4 py-2 rounded-lg flex-row items-center"
                >
                  <Text className="text-white font-medium">Remove</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                onPress={handleSelectImage}
                className="bg-blue-500 px-4 py-2 rounded-lg flex-row items-center"
              >
                <Text className="text-white font-medium">Select Image</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Fullscreen Modal with all images */}
      <Modal
        visible={fullscreenVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeFullscreen}
        statusBarTranslucent={true}
      >
        <View className="flex-1 bg-black">
          {/* Header */}
          <View className="absolute top-12 left-0 right-0 z-10 flex-row justify-between items-center px-6">
            <TouchableOpacity
              onPress={closeFullscreen}
              className="w-12 h-12 bg-black/50 rounded-full items-center justify-center"
            >
              <X color="white" size={28} />
            </TouchableOpacity>
            
            {imageArray.length > 1 && selectedImageIndex !== null && (
              <View className="bg-black/60 px-4 py-2 rounded-full">
                <Text className="text-white font-medium">
                  {selectedImageIndex + 1} / {imageArray.length}
                </Text>
              </View>
            )}
          </View>

          {/* Main Image Display */}
          {selectedImageIndex !== null && imageArray[selectedImageIndex] && (
            <View className="flex-1 items-center justify-center">
              <Image
                source={{ uri: imageArray[selectedImageIndex] }}
                style={{ 
                  width: screenWidth, 
                  height: screenWidth,
                  resizeMode: 'contain'
                }}
              />
            </View>
          )}

          {/* Navigation Arrows for multiple images */}
          {imageArray.length > 1 && selectedImageIndex !== null && (
            <>
              {selectedImageIndex > 0 && (
                <TouchableOpacity
                  onPress={goToPrev}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-18 h-18 bg-black/50 rounded-full items-center justify-center"
                  style={{ transform: [{ translateY: -24 }] }}
                >
                  <ChevronLeft color="white" size={60} />
                </TouchableOpacity>
              )}

              {selectedImageIndex < imageArray.length - 1 && (
                <TouchableOpacity
                  onPress={goToNext}
                  className="absolute right-6 top-1/2 -translate-y-1/2 w-18 h-18 bg-black/50 rounded-full items-center justify-center"
                  style={{ transform: [{ translateY: -24 }] }}
                >
                  <ChevronRight color="white" size={60} />
                </TouchableOpacity>
              )}
            </>
          )}

          {/* Thumbnail Strip at bottom */}
          {imageArray.length > 1 && (
            <View className="absolute bottom-10 left-0 right-0">
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 10 }}
              >
                <View className="flex-row space-x-2">
                  {imageArray.map((url, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setSelectedImageIndex(index)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${
                        selectedImageIndex === index ? 'border-white' : 'border-transparent'
                      }`}
                      activeOpacity={0.7}
                    >
                      <Image
                        source={{ uri: url }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
};

export default ProofImageGallerySingle;