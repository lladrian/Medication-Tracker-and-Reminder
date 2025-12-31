import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { X, Plus, ChevronLeft, ChevronRight } from 'lucide-react-native';

interface MedicationImage {
  id: number;
  image_url: string;
  name?: string;
  dosage?: string;
  created_at?: string;
}

interface MedicineImageGalleryProps {
  selectedImages?: number[]; // Array of selected image IDs
  onImagesChange?: (imageIds: number[]) => void;
  availableImages?: MedicationImage[]; // Optional: Predefined images to choose from
  placeholder?: string;
  maxDisplay?: number;
  editable?: boolean;
}

const MedicineImageGallerySingle: React.FC<MedicineImageGalleryProps> = ({
  selectedImages = [],
  onImagesChange,
  availableImages = [],
  placeholder = 'Select images...',
  maxDisplay = 4,
  editable = true,
}) => {
  const [selected, setSelected] = useState<number[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const { width: screenWidth } = Dimensions.get('window');
  const DEFAULT_PILL_IMAGE = "https://cdn-icons-png.flaticon.com/512/2785/2785482.png";

  // Sync selectedImages with local state
  useEffect(() => {
    if (selectedImages && Array.isArray(selectedImages)) {
      setSelected(selectedImages);
    } else if (selectedImages && typeof selectedImages === 'number') {
      // Handle single ID case
      setSelected([selectedImages]);
    }
  }, [selectedImages]);

  // Get selected image objects
  const selectedImageObjects = availableImages.filter(img =>
    selected.includes(img.id)
  );

  // If we have availableImages but no selection, show the first image
  const displayedImageObjects = selectedImageObjects.length > 0
    ? selectedImageObjects
    : (availableImages.length > 0 ? [availableImages[0]] : []);

  const displayedImages = maxDisplay ? displayedImageObjects.slice(0, maxDisplay) : displayedImageObjects;
  const remainingCount = displayedImageObjects.length - maxDisplay;

  const toggleImage = (imageId: number) => {
    const newSelection = selected.includes(imageId)
      ? selected.filter(id => id !== imageId)
      : [...selected, imageId];

    setSelected(newSelection);
    if (onImagesChange) {
      onImagesChange(newSelection);
    }
  };

  const openFullscreen = (index: number) => {
    if (displayedImageObjects.length > 0) {
      setSelectedImageIndex(index);
      setFullscreenVisible(true);
    }
  };

  const closeFullscreen = () => {
    setFullscreenVisible(false);
    setSelectedImageIndex(null);
  };

  const goToNext = () => {
    if (selectedImageIndex !== null && selectedImageIndex < displayedImageObjects.length) {
      setSelectedImageIndex(selectedImageIndex + 1);
    }
  };

  const goToPrev = () => {
    if (selectedImageIndex !== null && selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  const handleClearAll = () => {
    setSelected([]);
    if (onImagesChange) {
      onImagesChange([]);
    }
  };

  const getSelectedLabels = () => {
    if (selected.length === 0 && availableImages.length === 0) {
      return placeholder;
    }

    if (displayedImageObjects.length === 1) {
      const image = displayedImageObjects[0];
      return image?.name || 'Medication Image';
    }

    return `${displayedImageObjects.length} images selected`;
  };

  const getSelectedNames = () => {
    return selected
      .map(id => {
        const image = availableImages.find(img => img.id === id);
        return image?.name || '';
      })
      .filter(name => name)
      .join(', ');
  };

  // Get the current image for display
  const getCurrentImage = () => {
    if (selectedImageIndex !== null && displayedImageObjects[selectedImageIndex]) {
      return displayedImageObjects[selectedImageIndex];
    }
    return displayedImageObjects.length > 0 ? displayedImageObjects[0] : null;
  };

  return (
    <View className="w-full">
      {/* Header with selection button */}
      <View className="flex-row justify-between items-center mb-3">
        {editable && (
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            className="flex-row items-center bg-blue-100 px-3 py-1 rounded-lg"
          >
            <Plus size={16} color="#3b82f6" />
            <Text className="text-blue-600 font-medium ml-1">Select</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Selection Button (like MedicineMultiSelect) */}
      {editable && (
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl p-4 relative min-h-[56px] justify-center mb-3"
          activeOpacity={0.7}
        >
          <View className="pr-10">
            <Text className={`text-lg ${displayedImageObjects.length > 0 ? 'text-gray-800' : 'text-gray-400'}`}>
              {getSelectedLabels()}
            </Text>
            {selected.length > 0 && (
              <Text className="text-sm text-gray-500 mt-1">
                {getSelectedNames()}
              </Text>
            )}
          </View>

          <View className="absolute right-4 top-0 bottom-0 justify-center">
            <Plus color="#6b7280" size={20} />
          </View>
        </TouchableOpacity>
      )}

      {/* Selected Images Grid */}
      {displayedImageObjects.length === 0 ? (
        <View className="items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 bg-gray-50">
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-3">
            <Plus size={24} color="#3b82f6" />
          </View>
          {/* <Text className="text-gray-600 font-medium"></Text>
          <Text className="text-gray-400 text-sm mt-1">
            {editable ? 'Tap "Select" to add images' : 'No images available'}
          </Text> */}
        </View>
      ) : (
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row">
              {displayedImages.map((item, index) => (
                <TouchableOpacity
                  key={item.id || index}
                  onPress={() => openFullscreen(index)}
                  activeOpacity={0.7}
                  className="relative mr-3"
                >
                  <Image
                    source={{ uri: item.image_url || DEFAULT_PILL_IMAGE }}
                    className="w-24 h-24 rounded-xl"
                    resizeMode="cover"
                  />

                  {/* Image info overlay */}
                  {(item.name || item.dosage) && (
                    <View className="absolute bottom-0 left-0 right-0 bg-black/50 rounded-b-xl p-2">
                      {item.name && (
                        <Text className="text-white text-xs font-medium" numberOfLines={1}>
                          {item.name}
                        </Text>
                      )}
                      {item.dosage && (
                        <Text className="text-gray-300 text-xs" numberOfLines={1}>
                          {item.dosage}
                        </Text>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              ))}

              {/* Show remaining count */}
              {remainingCount > 0 && (
                <TouchableOpacity
                  onPress={() => openFullscreen(0)}
                  activeOpacity={0.7}
                  className="items-center justify-center w-24 h-24 bg-gray-100 rounded-xl"
                >
                  <Text className="text-2xl font-bold text-gray-500">+{remainingCount}</Text>
                  <Text className="text-gray-400 text-xs mt-1">More</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>

          {/* Image count and clear button */}
          <View className="flex-row justify-between items-center mt-2">
            <Text className="text-gray-500 text-sm">
              {displayedImageObjects.length} image{displayedImageObjects.length !== 1 ? 's' : ''}
              {!editable && ' available'}
            </Text>
            {editable && displayedImageObjects.length > 0 && (
              <TouchableOpacity onPress={handleClearAll}>
                <Text className="text-red-500 text-sm font-medium">Clear All</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Selection Modal (like MedicineMultiSelect) */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-end"
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl max-h-[80%]" onStartShouldSetResponder={() => true}>
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row justify-between items-center">
                <Text className="text-xl font-bold text-gray-800">
                  Select Images
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text className="text-blue-500 font-semibold">Done</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-gray-500 mt-1">
                {selected.length} selected
              </Text>
            </View>

            <ScrollView className="p-4">
              {availableImages.length === 0 ? (
                <View className="items-center justify-center py-8">
                  <Text className="text-gray-500 text-lg">No images available</Text>
                  <Text className="text-gray-400 mt-2">Add images first</Text>
                </View>
              ) : (
                <View className="flex-row flex-wrap -mx-1">
                  {availableImages.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => toggleImage(item.id)}
                      className={`w-1/2 p-2 ${selected.includes(item.id) ? 'opacity-100' : 'opacity-60'}`}
                      activeOpacity={0.7}
                    >
                      <View className="relative">
                        <Image
                          source={{ uri: item.image_url || DEFAULT_PILL_IMAGE }}
                          className="w-full h-32 rounded-lg"
                          resizeMode="cover"
                        />

                        {/* Selection Checkmark */}
                        {selected.includes(item.id) && (
                          <View className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full items-center justify-center">
                            <Text className="text-white font-bold">✓</Text>
                          </View>
                        )}

                        {/* Image Info */}
                        {(item.name || item.dosage) && (
                          <View className="absolute bottom-0 left-0 right-0 bg-black/60 rounded-b-lg p-2">
                            {item.name && (
                              <Text className="text-white text-xs font-medium" numberOfLines={1}>
                                {item.name}
                              </Text>
                            )}
                            {item.dosage && (
                              <Text className="text-gray-300 text-xs" numberOfLines={1}>
                                {item.dosage}
                              </Text>
                            )}
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </ScrollView>

            <View className="p-4 border-t border-gray-200">
              <TouchableOpacity
                onPress={handleClearAll}
                className="bg-red-50 p-3 rounded-lg items-center"
                activeOpacity={0.7}
                disabled={selected.length === 0}
              >
                <Text className={`font-semibold ${selected.length === 0 ? 'text-gray-400' : 'text-red-600'}`}>
                  Clear All
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Full Screen Modal */}
      {/* <Modal
        visible={fullscreenVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeFullscreen}
        statusBarTranslucent={true}
      >
        <View className="flex-1 bg-black">
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 999,
              elevation: 999,
            }}
            className="pt-12 pb-6 bg-gradient-to-b from-black/80 to-transparent"
          >
            <View className="flex-row justify-between items-center px-6">
              <TouchableOpacity
                onPress={closeFullscreen}
                activeOpacity={0.8}
                style={{
                  zIndex: 1000,
                  elevation: 1000,
                }}
                className="w-12 h-12 bg-black/60 rounded-full items-center justify-center border border-white/20"
              >
                <X color="white" size={26} />
              </TouchableOpacity>

              {displayedImageObjects.length > 1 && selectedImageIndex !== null && (
                <View className="bg-black/60 px-4 py-2 rounded-full border border-white/20">
                  <Text className="text-white font-medium">
                    {selectedImageIndex + 1}
                    <Text className="text-gray-300">
                      {" "} / {displayedImageObjects.length}
                    </Text>
                  </Text>
                </View>
              )}
            </View>
          </View>

          {getCurrentImage() && (
            <View className="flex-1 justify-start items-center">
              <ScrollView
                maximumZoomScale={5}
                minimumZoomScale={1}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ flex: 1, justifyContent: 'center' }}
                bouncesZoom={true}
                pinchGestureEnabled={true}
              >
                <Image
                  source={{ uri: getCurrentImage()!.image_url || DEFAULT_PILL_IMAGE }}
                  style={{ width: screenWidth, height: screenWidth }}
                  resizeMode="contain"
                  className="rounded-lg"
                />

                <View className="pt-8 pb-12 bg-gradient-to-t from-black/90 via-black/70 to-transparent">
                  <View className="px-6">
                    <View className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20">
                      {getCurrentImage()!.name && (
                        <View className="flex-row items-center mb-2">
                          <View className="w-2 h-8 bg-blue-500 rounded-full mr-3" />
                          <Text className="text-white text-xl font-bold">
                            {getCurrentImage()!.name}
                          </Text>
                        </View>
                      )}

                      <View className="space-y-3">
                        {getCurrentImage()!.dosage && (
                          <View className="flex-row items-center">
                            <View className="w-8 h-8 bg-blue-500/20 rounded-lg items-center justify-center mr-3">
                              <Text className="text-blue-400 font-bold">💊</Text>
                            </View>
                            <View>
                              <Text className="text-gray-300 text-sm">Dosage</Text>
                              <Text className="text-white font-medium">
                                {getCurrentImage()!.dosage}
                              </Text>
                            </View>
                          </View>
                        )}

                        {getCurrentImage()!.created_at && (
                          <View className="flex-row items-center">
                            <View className="w-8 h-8 bg-purple-500/20 rounded-lg items-center justify-center mr-3">
                              <Text className="text-purple-400 font-bold">📅</Text>
                            </View>
                            <View>
                              <Text className="text-gray-300 text-sm">Added Date</Text>
                              <Text className="text-white font-medium">
                                {getCurrentImage()!.created_at}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              </ScrollView>
            </View>
          )}

          {displayedImageObjects.length > 1 && (
            <>
              {selectedImageIndex !== null && selectedImageIndex > 0 && (
                <TouchableOpacity
                  onPress={goToPrev}
                  activeOpacity={0.8}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/60 backdrop-blur-sm rounded-full items-center justify-center border border-white/20 shadow-lg shadow-black/50"
                  style={{ transform: [{ translateY: -20 }] }}
                >
                  <ChevronLeft size={50} color="white" />
                </TouchableOpacity>
              )}

              {selectedImageIndex !== null && selectedImageIndex < displayedImageObjects.length - 1 && (
                <TouchableOpacity
                  onPress={goToNext}
                  activeOpacity={0.8}
                  className="absolute right-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/60 backdrop-blur-sm rounded-full items-center justify-center border border-white/20 shadow-lg shadow-black/50"
                  style={{ transform: [{ translateY: -20 }] }}
                >
                  <ChevronRight size={50} color="white" />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Modal>  */}

      <Modal
        visible={fullscreenVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeFullscreen}
        statusBarTranslucent={true}
      >
        <View className="flex-1 bg-black">
          {/* Gradient Overlay Header */}
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 999,
              elevation: 999,
            }}
            className="pt-12 pb-6 bg-gradient-to-b from-black/80 to-transparent"
          >
            <View className="flex-row justify-between items-center px-6">
              <TouchableOpacity
                onPress={closeFullscreen}
                activeOpacity={0.8}
                style={{
                  zIndex: 1000,
                  elevation: 1000,
                }}
                className="w-12 h-12 bg-black/60 rounded-full items-center justify-center border border-white/20"
              >
                <X color="white" size={26} />
              </TouchableOpacity>

              {availableImages.length > 0 && selectedImageIndex !== null && (
                <View className="bg-black/60 px-4 py-2 rounded-full border border-white/20">
                  <Text className="text-white font-medium">
                    {selectedImageIndex + 1}
                    <Text className="text-gray-300">
                      {" "} / {availableImages.length}
                    </Text>
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Full Screen Image - Show from availableImages instead of selectedImageObjects */}
          {selectedImageIndex !== null && availableImages[selectedImageIndex] && (
            <View className="flex-1 justify-start items-center">
              <ScrollView
                maximumZoomScale={5}
                minimumZoomScale={1}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ flex: 1, justifyContent: 'center' }}
                bouncesZoom={true}
                pinchGestureEnabled={true}
              >
                <Image
                  source={{ uri: availableImages[selectedImageIndex].image_url || DEFAULT_PILL_IMAGE }}
                  style={{ width: screenWidth, height: screenWidth }}
                  resizeMode="contain"
                  className="rounded-lg"
                />

                {/* Gradient Overlay Footer with Image Info */}
                <View className="pt-8 pb-12 bg-gradient-to-t from-black/90 via-black/70 to-transparent">
                  <View className="px-6">
                    <View className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20">
                      {availableImages[selectedImageIndex].name && (
                        <View className="flex-row items-center mb-2">
                          <View className="w-2 h-8 bg-blue-500 rounded-full mr-3" />
                          <Text className="text-white text-xl font-bold">
                            {availableImages[selectedImageIndex].name}
                          </Text>
                        </View>
                      )}

                      <View className="space-y-3">
                        {availableImages[selectedImageIndex].dosage && (
                          <View className="flex-row items-center">
                            <View className="w-8 h-8 bg-blue-500/20 rounded-lg items-center justify-center mr-3">
                              <Text className="text-blue-400 font-bold">💊</Text>
                            </View>
                            <View>
                              <Text className="text-gray-300 text-sm">Dosage</Text>
                              <Text className="text-white font-medium">
                                {availableImages[selectedImageIndex].dosage}
                              </Text>
                            </View>
                          </View>
                        )}

                        {availableImages[selectedImageIndex].created_at && (
                          <View className="flex-row items-center">
                            <View className="w-8 h-8 bg-purple-500/20 rounded-lg items-center justify-center mr-3">
                              <Text className="text-purple-400 font-bold">📅</Text>
                            </View>
                            <View>
                              <Text className="text-gray-300 text-sm">Added Date</Text>
                              <Text className="text-white font-medium">
                                {availableImages[selectedImageIndex].created_at}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              </ScrollView>
            </View>
          )}

          {/* Enhanced Navigation Arrows - Use availableImages length */}
          {availableImages.length > 1 && (
            <>
              {selectedImageIndex !== null && selectedImageIndex > 0 && (
                <TouchableOpacity
                  onPress={goToPrev}
                  activeOpacity={0.8}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/60 backdrop-blur-sm rounded-full items-center justify-center border border-white/20 shadow-lg shadow-black/50"
                  style={{ transform: [{ translateY: -20 }] }}
                >
                  <ChevronLeft size={50} color="white" />
                </TouchableOpacity>
              )}

              {selectedImageIndex !== null && selectedImageIndex < availableImages.length - 1 && (
                <TouchableOpacity
                  onPress={goToNext}
                  activeOpacity={0.8}
                  className="absolute right-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/60 backdrop-blur-sm rounded-full items-center justify-center border border-white/20 shadow-lg shadow-black/50"
                  style={{ transform: [{ translateY: -20 }] }}
                >
                  <ChevronRight size={50} color="white" />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Modal>
    </View>
  );
};

export default MedicineImageGallerySingle;