import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';

interface Option {
  id: string;
  label: string;
  value: string;
}

interface SingleSelectDropdownProps {
  options: Option[];
  selectedValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  title?: string;
}

const SingleSelectDropdown: React.FC<SingleSelectDropdownProps> = ({
  options,
  selectedValue = '',
  onValueChange,
  placeholder = 'Select an option...',
  title = 'Select Option',
}) => {
  const [selected, setSelected] = useState<string>(selectedValue);
  const [modalVisible, setModalVisible] = useState(false);

  const selectOption = (value: string) => {
    setSelected(value);
    if (onValueChange) {
      onValueChange(value);
    }
    setModalVisible(false); // Close modal after selection
  };

  const getSelectedLabel = () => {
    if (!selected) {
      return placeholder;
    }
    
    const selectedOption = options.find(option => option.value === selected);
    return selectedOption?.label || placeholder;
  };

  const handleClear = () => {
    setSelected('');
    if (onValueChange) {
      onValueChange('');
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
          <Text className={`text-lg ${selected ? 'text-gray-800' : 'text-gray-400'}`}>
            {getSelectedLabel()}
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
                  {title}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text className="text-blue-500 font-semibold">Close</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-gray-500 mt-1">
                {selected ? '1 selected' : 'None selected'}
              </Text>
            </View>

            <FlatList
              data={options}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => selectOption(item.value)}
                  className="flex-row items-center justify-between p-4 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-lg text-gray-800">{item.label}</Text>
                  {selected === item.value && (
                    <Check color="#3b82f6" size={24} />
                  )}
                </TouchableOpacity>
              )}
            />

            {selected && (
              <View className="p-4 border-t border-gray-200">
                <TouchableOpacity
                  onPress={handleClear}
                  className="bg-red-50 p-3 rounded-lg items-center"
                  activeOpacity={0.7}
                >
                  <Text className="text-red-600 font-semibold">Clear Selection</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default SingleSelectDropdown;