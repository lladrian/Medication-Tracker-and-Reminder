import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { ChevronDown, Check, Pill } from 'lucide-react-native';
import { get_all_medication } from '../../db/medication'; // Adjust import path

interface Medication {
  id?: number;
  name: string;
  dosage: string;
  image_url?: string;
  status: string;
  created_at: string;
}

interface MedicineMultiSelectProps {
  selectedMedications?: number[]; // Array of medication IDs
  onMedicationsChange?: (medicationIds: number[]) => void;
  placeholder?: string;
}

const MedicineMultiSelect: React.FC<MedicineMultiSelectProps> = ({
  selectedMedications = [],
  onMedicationsChange,
  placeholder = 'Select medications...',
}) => {
  const [selected, setSelected] = useState<number[]>(selectedMedications);
  const [modalVisible, setModalVisible] = useState(false);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(false);

  // Load medications when modal opens
  useEffect(() => {
    if (modalVisible) {
      loadMedications();
    }
  }, [modalVisible]);

  const loadMedications = async () => {
    try {
      setLoading(true);
      const allMeds = get_all_medication() as Medication[];
      // Filter only active medications if needed
      // const activeMeds = allMeds.filter(med => med.status === 'active');
      setMedications(allMeds);
    } catch (error) {
      console.error('Error loading medications:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleMedication = (medicationId: number) => {
    const newSelection = selected.includes(medicationId)
      ? selected.filter(id => id !== medicationId)
      : [...selected, medicationId];

    setSelected(newSelection);
    if (onMedicationsChange) {
      onMedicationsChange(newSelection);
    }
  };

  const getSelectedLabels = () => {
    if (selected.length === 0) {
      return placeholder;
    }
    
    if (selected.length === 1) {
      const med = medications.find(m => m.id === selected[0]);
      return med ? med.name : `${selected.length} medication selected`;
    }
    
    return `${selected.length} medications selected`;
  };

  const getSelectedNames = () => {
    return selected
      .map(id => {
        const med = medications.find(m => m.id === id);
        return med ? med.name : '';
      })
      .filter(name => name)
      .join(', ');
  };

  const handleClearAll = () => {
    setSelected([]);
    if (onMedicationsChange) {
      onMedicationsChange([]);
    }
  };

  const handleDone = () => {
    setModalVisible(false);
  };

  const renderMedicationItem = ({ item }: { item: Medication }) => (
    <TouchableOpacity
      onPress={() => toggleMedication(item.id!)}
      className="flex-row items-center justify-between p-4 border-b border-gray-100"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center flex-1">
        {/* Medication Icon */}
        <View className="w-10 h-10 rounded-lg items-center justify-center mr-3 bg-blue-50">
          {item.image_url ? (
            <View className="w-8 h-8 rounded-md bg-blue-100" />
          ) : (
            <Pill size={20} color="#3b82f6" />
          )}
        </View>
        
        <View className="flex-1">
          <Text className="text-lg font-medium text-gray-800">{item.name}</Text>
          <Text className="text-sm text-gray-500">Dosage: {item.dosage || 'Not specified'}</Text>
        </View>
      </View>
      
      {selected.includes(item.id!) && (
        <Check color="#3b82f6" size={24} />
      )}
    </TouchableOpacity>
  );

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
          {selected.length > 0 && (
            <Text className="text-sm text-gray-500 mt-1">
              {getSelectedNames()}
            </Text>
          )}
        </View>

        <View className="absolute right-4 top-0 bottom-0 justify-center">
          <ChevronDown color="#6b7280" size={20} />
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={handleDone}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-end"
          activeOpacity={1}
          onPress={handleDone}
        >
          <View className="bg-white rounded-t-3xl max-h-[80%]" onStartShouldSetResponder={() => true}>
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row justify-between items-center">
                <Text className="text-xl font-bold text-gray-800">
                  Select Medications
                </Text>
                <TouchableOpacity onPress={handleDone}>
                  <Text className="text-blue-500 font-semibold">Done</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-gray-500 mt-1">
                {selected.length} selected
              </Text>
            </View>

            {loading ? (
              <View className="p-8 items-center justify-center">
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text className="text-gray-500 mt-2">Loading medications...</Text>
              </View>
            ) : medications.length === 0 ? (
              <View className="p-8 items-center justify-center">
                <Pill size={48} color="#9ca3af" />
                <Text className="text-gray-500 mt-2 text-lg">No medications found</Text>
                <Text className="text-gray-400 mt-1">Add medications first</Text>
              </View>
            ) : (
              <>
                <FlatList
                  data={medications}
                  keyExtractor={item => item.id!.toString()}
                  renderItem={renderMedicationItem}
                  initialNumToRender={10}
                  removeClippedSubviews={true}
                />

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
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default MedicineMultiSelect;