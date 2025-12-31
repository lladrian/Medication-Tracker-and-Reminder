import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';

// Generate hours from 01:00 to 24:00 (24-hour format)
const generateHours = () => {
  const hours = [];
  for (let i = 1; i <= 24; i++) {
    const displayHour = i === 24 ? '00' : i.toString().padStart(2, '0');
    const formattedHour = `${displayHour}:00`;
    hours.push({ 
      id: i.toString(),
      label: formattedHour, 
      value: formattedHour,
    });
  }
  return hours;
};

const hours = generateHours();

interface HourMultiSelectProps {
  selectedHours?: string[];
  onHoursChange?: (hours: string[]) => void;
  placeholder?: string;
}

const HourMultiSelect: React.FC<HourMultiSelectProps> = ({
  selectedHours = [],
  onHoursChange,
  placeholder = 'Select hours...',
}) => {
  const [selected, setSelected] = useState<string[]>(selectedHours);
  const [modalVisible, setModalVisible] = useState(false);

  const toggleHour = (hourValue: string) => {
    const newSelection = selected.includes(hourValue)
      ? selected.filter(item => item !== hourValue)
      : [...selected, hourValue];

    setSelected(newSelection);
    if (onHoursChange) {
      onHoursChange(newSelection);
    }
  };

  const getSelectedLabels = () => {
    if (selected.length === 0) {
      return placeholder;
    }
    
    // Sort selected hours numerically
    const sortedSelected = [...selected].sort((a, b) => {
      const hourA = parseInt(a.split(':')[0]);
      const hourB = parseInt(b.split(':')[0]);
      return hourA - hourB;
    });

    return sortedSelected.join(', ');
  };

  const handleClearAll = () => {
    setSelected([]);
    if (onHoursChange) {
      onHoursChange([]);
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
        <View className="pr-10">
          <Text className={`text-lg ${selected.length > 0 ? 'text-gray-800' : 'text-gray-400'}`}>
            {getSelectedLabels()}
          </Text>
        </View>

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
                  Select Hours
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
              data={hours}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => toggleHour(item.value)}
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

export default HourMultiSelect;