import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';

const days = [
  { id: '1', label: 'Monday', value: 'monday' },
  { id: '2', label: 'Tuesday', value: 'tuesday' },
  { id: '3', label: 'Wednesday', value: 'wednesday' },
  { id: '4', label: 'Thursday', value: 'thursday' },
  { id: '5', label: 'Friday', value: 'friday' },
  { id: '6', label: 'Saturday', value: 'saturday' },
  { id: '7', label: 'Sunday', value: 'sunday' },
];

interface CustomMultiSelectProps {
  selectedDays?: string[];
  onDaysChange?: (days: string[]) => void;
}

const CustomMultiSelectDays: React.FC<CustomMultiSelectProps> = ({
  selectedDays = [],
  onDaysChange,
}) => {
  const [selected, setSelected] = useState<string[]>(selectedDays);
  const [modalVisible, setModalVisible] = useState(false);

  const toggleItem = (value: string) => {
    const newSelection = selected.includes(value)
      ? selected.filter(item => item !== value)
      : [...selected, value];

    setSelected(newSelection);
    if (onDaysChange) {
      onDaysChange(newSelection);
    }
  };

  const getSelectedLabels = () => {
    return selected
      .map(val => days.find(day => day.value === val)?.label)
      .filter(Boolean)
      .join(', ');
  };

  const handleClearAll = () => {
    setSelected([]);
    if (onDaysChange) {
      onDaysChange([]);
    }
    setModalVisible(false);
  };

  return (
    <View>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl p-4 relative min-h-[56px] justify-center"
        activeOpacity={0.7}
      >
        {/* Text container with proper padding */}
        <View className="pr-10">
          <Text className={`text-lg ${selected.length > 0 ? 'text-gray-800' : 'text-gray-400'}`}>
            {selected.length > 0 ? getSelectedLabels() : 'Select days...'}
          </Text>
        </View>

        {/* Chevron icon - perfectly centered */}
        <View className="absolute right-4 top-0 bottom-0 justify-center">
          <ChevronDown color="#6b7280" size={20} />
        </View>
      </TouchableOpacity>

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
          <View className="bg-white rounded-t-3xl max-h-[80%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row justify-between items-center">
                <Text className="text-xl font-bold text-gray-800">
                  Select Days
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text className="text-blue-500 font-semibold">Done</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-gray-500 mt-1">
                {selected.length} selected
              </Text>
            </View>

            <FlatList
              data={days}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => toggleItem(item.value)}
                  className="flex-row items-center justify-between p-4 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-lg text-gray-800">{item.label}</Text>
                  {selected.includes(item.value) && (
                    <Check color="#3b82f6" size={24} />
                  )}
                </TouchableOpacity>
              )}
            />

            <View className="p-4 border-t border-gray-200">
              <TouchableOpacity
                onPress={handleClearAll}
                className="bg-red-50 p-3 rounded-lg items-center mb-2"
                activeOpacity={0.7}
              >
                <Text className="text-red-600 font-semibold">Clear All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default CustomMultiSelectDays;