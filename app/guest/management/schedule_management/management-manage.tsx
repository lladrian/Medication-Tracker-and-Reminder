import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ScrollView,
  Image,
  Button
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import {
  add_schedule,
  get_all_schedule,
  update_schedule,
  delete_schedule
} from "../../../../db/schedule";
import {
  get_all_medication
} from "../../../../db/medication";
import { Trash2, Edit, PlusSquare, Plus, X as Close, Pill } from "lucide-react-native";

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

import CameraButton from '../../../../components/ui/take_photo';
import CustomMultiSelectDays from '../../../../components/ui/multi_select_days';
import HourMultiSelect from '../../../../components/ui/multi_select_hours';
import MedicineMultiSelect from '../../../../components/ui/multi_select_medicines';
import SingleSelectDropdown from '../../../../components/ui/single_select';
import MedicineImageGallery from '../../../../components/ui/multi_image_medicines';




export default function ScheduleManagementScreen() {
  const [meds, setMeds] = useState<any[]>([]);
  const [medication, setMedication] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [recurringDays, setRecurringDays] = useState<string[]>([]);
  const [medicationReminders, setMedicationReminders] = useState<string[]>([]);
  const [selectedMedIds, setSelectedMedIds] = useState<number[]>([]);
  const [status, setStatus] = useState<string>('active');


  // Fetch medications when screen is focused
  useFocusEffect(
    useCallback(() => {
      setMeds(get_all_schedule());
      setMedication(get_all_medication());
    }, [])
  );


  const statusOptions = [
    { id: '1', label: 'Active', value: 'active' },
    { id: '2', label: 'Inactive', value: 'inactive' },
    { id: '3', label: 'Paused', value: 'paused' },
    { id: '4', label: 'Completed', value: 'completed' },
  ];


  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      quality: 1,
    });

    if (!result.canceled) {
      const pickedUri = result.assets[0].uri;
      const filename = pickedUri.split('/').pop();
      if (!filename) return;

      const fs: any = FileSystem; // fix TypeScript typing issue
      const dest = fs.documentDirectory + filename;

      try {
        // await fs.copyAsync({ from: pickedUri, to: dest });
        // setImageUri(pickedUri);
        // onSelect(pickedUri);

        setImageUri(pickedUri);
        // onSelect(dest);
      } catch (error) {
        console.log("Error saving image:", error);
      }
    }
  };


  function getCurrentFormattedDateTime(): string {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  const sortTimeArray = (times: string[]): string[] => {
    if (!times || times.length === 0) return [];

    return [...times].sort((a, b) => {
      // Extract hours and minutes
      const [hoursA, minutesA] = a.split(':').map(Number);
      const [hoursB, minutesB] = b.split(':').map(Number);

      // Convert to total minutes for accurate sorting
      const totalMinutesA = hoursA * 60 + (minutesA || 0);
      const totalMinutesB = hoursB * 60 + (minutesB || 0);

      return totalMinutesA - totalMinutesB;
    });
  };


  const sortWeekdays = (days: string[]): string[] => {
    const weekdayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    return [...days].sort((a, b) =>
      weekdayOrder.indexOf(a.toLowerCase()) - weekdayOrder.indexOf(b.toLowerCase())
    );
  };

  // Add or update medication
  const handleSave = () => {
    if (!name) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    const input_data = {
      schedule_name: name,
      created_at: getCurrentFormattedDateTime(),
      status: status,
      medicine: selectedMedIds,
      recurring_days: sortWeekdays(recurringDays),
      medication_reminder: sortTimeArray(medicationReminders)
    }


    if (editingId) {
      update_schedule(editingId, input_data);
      setEditingId(null);
      Alert.alert("Updated!", `${name} updated successfully.`);
    } else {
      add_schedule(input_data);
      Alert.alert("Added!", `${name} added successfully.`);
    }

    setMeds(get_all_schedule());
    setName("");
    setDosage("");
    setStatus("");
    setEditingId(null);
    setImageUri(null);
    setMedicationReminders([])
    setRecurringDays([])
    setSelectedMedIds([])
    setModalVisible(false);
  };


  const handleEdit = (med: any) => {
    setEditingId(med.id);
    setName(med.schedule_name);
    setStatus(med.status);
    setDosage(med.dosage);
    setImageUri(med.image_url);



    // Parse JSON strings to arrays
    let medicationRemindersArray: string[] = [];
    let recurringDaysArray: string[] = [];
    let medicineArray: number[] = [];

    try {
      medicationRemindersArray = JSON.parse(med.medication_reminder || '[]');
    } catch (error) {
      console.error("Error parsing medication_reminder:", error);
      medicationRemindersArray = [];
    }

    try {
      recurringDaysArray = JSON.parse(med.recurring_days || '[]');
    } catch (error) {
      console.error("Error parsing recurring_days:", error);
      recurringDaysArray = [];
    }

    try {
      medicineArray = JSON.parse(med.medicine || '[]');
    } catch (error) {
      console.error("Error parsing recurring_days:", error);
      medicineArray = [];
    }

    // Set state with arrays
    setMedicationReminders(medicationRemindersArray);
    setRecurringDays(recurringDaysArray);
    setSelectedMedIds(medicineArray)

    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    delete_schedule(id)
    setName("");
    setStatus("");
    setDosage("");
    setEditingId(null);
    setImageUri(null);
    setMedicationReminders([])
    setRecurringDays([])
    setSelectedMedIds([])
    setModalVisible(false);
    setMeds(get_all_schedule());
    Alert.alert("Deleted!", "Medication removed.");
  };

  return (
    <View className="flex-1 bg-gray-100 p-4">
      {/* Header */}
      <Text className="text-2xl font-bold text-black mb-2">
        Schedule Management
      </Text>

      {/* Medication List */}
      {meds.length === 0 ? (
        <Text className="text-center text-gray-500 mt-20 text-lg">
          No medications yet. Add some!
        </Text>
      ) : (
        <FlatList
          data={meds}
          keyExtractor={(item) => item.id!.toString()}
          contentContainerStyle={{ padding: 4 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleEdit(item)}
              activeOpacity={0.7}
              className="border border-gray-300 rounded-lg p-4 mt-4"
            >
              <View className="flex-row items-center">
                {/* Icon Container */}
                <View
                  className="w-10 h-10 rounded-lg items-center justify-center mr-4"
                  style={{ backgroundColor: '#3B82F615' }} // Light blue
                >
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      className="w-8 h-8 rounded-md"
                      resizeMode="cover"
                    />
                  ) : (
                    <Pill size={20} color="#3B82F6" />
                  )}
                </View>

                {/* Content */}
                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text className="font-bold text-gray-800">
                      {item.schedule_name}
                    </Text>
                    <View className="ml-2 bg-gray-300 px-2 py-0.5 rounded-full">
                      <Text className="text-black text-xs font-extrabold">{item.status?.toUpperCase() || 'UNKNOWN'}</Text>
                    </View>
                  </View>
                  {item.created_at && (
                    <Text className="text-gray-500 text-xs mt-1">
                      {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                  )}
                </View>

                {/* Right Chevron */}
                <View className="ml-2">
                  <Text className="text-gray-400">{">"}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-full absolute bottom-6 right-6 shadow-lg"
        onPress={() => {
          setEditingId(null);
          setImageUri(null);
          setName("");
          setStatus("");
          setDosage("");
          setModalVisible(true);
          setMedicationReminders([])
          setRecurringDays([])
          setSelectedMedIds([])
        }}
      >
        <Plus color="white" size={28} />
      </TouchableOpacity>

      {/* Modal for Add/Edit Medication */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        {/* Dark semi-transparent backdrop */}
        <TouchableOpacity
          activeOpacity={1}
          className="flex-1 justify-center items-center bg-black/60"
          onPress={() => setModalVisible(false)}
        >
          {/* Modal container - stops propagation when clicked */}
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
            className="w-11/12 max-w-md max-h-[600px]"
          >
            <View className="bg-white rounded-2xl h-full shadow-2xl shadow-black/25 overflow-hidden">
              {/* Modern header with accent color - fixed position */}
              <View className="bg-blue-600 px-6 py-5">
                <Text className="text-2xl font-bold text-white text-center">
                  {editingId ? "Edit Schedule" : "Add Schedule"}
                </Text>
                <Text className="text-white/90 text-center mt-1 text-sm">
                  {editingId ? "Update your medication details" : "Add a new medication to your schedule"}
                </Text>
              </View>

              {/* Scrollable content area with fixed height */}
              <ScrollView
                showsVerticalScrollIndicator={true}
                style={{ maxHeight: '100%' }}
                contentContainerStyle={{
                  paddingHorizontal: 24,
                  paddingVertical: 16,
                  flexGrow: 1
                }}
              >
                <View className="flex-1 justify-between">
                  {/* Inputs container */}
                  <View className="space-y-5">
                    {/* Medication Image Section */}
                    {editingId && (
                      <View>
                        <Text className="text-gray-700 font-semibold mb-2 ml-1">Medication Images</Text>
                        <MedicineImageGallery
                          selectedImages={selectedMedIds}
                          onImagesChange={setSelectedMedIds}
                          availableImages={medication}
                          maxDisplay={10}
                          editable={false}
                        />
                      </View>
                    )}
                    {/* Medication Name Input */}
                    <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Schedue Name</Text>
                      <TextInput
                        placeholder="Schedule Name"
                        className="border-2 border-gray-200 rounded-xl p-4 bg-gray-50 text-gray-800 font-medium"
                        value={name}
                        onChangeText={setName}
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>

                    <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Status</Text>
                      <SingleSelectDropdown
                        options={statusOptions}
                        selectedValue={status}
                        onValueChange={setStatus}
                      />
                    </View>

                    <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Medication</Text>
                      <MedicineMultiSelect
                        selectedMedications={selectedMedIds}
                        onMedicationsChange={setSelectedMedIds}
                      />
                    </View>

                    <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Medication Reminder</Text>
                      <HourMultiSelect
                        selectedHours={medicationReminders}
                        onHoursChange={setMedicationReminders}
                      />
                    </View>

                    <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Recurring Day</Text>
                      <CustomMultiSelectDays
                        selectedDays={recurringDays}
                        onDaysChange={setRecurringDays}
                      />
                    </View>

                  </View>

                  {/* Action Buttons - pushed to bottom */}
                  <View className="space-y-4 pt-2 pb-4">
                    {/* Submit Button */}
                    <TouchableOpacity
                      className="bg-green-500 px-6 py-4 rounded-xl shadow-lg active:opacity-90 mt-5"
                      onPress={handleSave}
                      activeOpacity={0.8}
                    >
                      <Text className="text-white font-bold text-lg text-center">SUBMIT</Text>
                    </TouchableOpacity>

                    {/* Delete Button - conditional */}
                    {editingId && (
                      <TouchableOpacity
                        className="bg-red-500 px-6 py-4 rounded-xl shadow-lg active:opacity-90 mt-5"
                        onPress={() => handleDelete(editingId!)}
                        activeOpacity={0.8}
                      >
                        <Text className="text-white font-bold text-lg text-center">DELETE</Text>
                      </TouchableOpacity>
                    )}

                    {/* Cancel Button */}
                    <TouchableOpacity
                      className="bg-gray-400 px-6 py-4 rounded-xl shadow-lg active:opacity-90 mt-5"
                      onPress={() => setModalVisible(false)}
                      activeOpacity={0.8}
                    >
                      <Text className="font-bold text-gray-700 text-lg text-center">CANCEL</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Full Screen Image Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View className="flex-1 bg-white">
          {/* Header with close button */}
          <View className="absolute top-12 left-0 right-0 z-10 flex-row justify-between items-center px-6">
            <TouchableOpacity
              onPress={() => setImageModalVisible(false)}
              className="w-18 h-18 p-2 bg-black/50 rounded-full items-center justify-center"
            >
              <Close color="white" size={40} />
            </TouchableOpacity>
          </View>

          {/* Full Screen Image */}
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              className="flex-1"
              resizeMode="contain"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <View className="w-40 h-40 bg-gray-800 rounded-full items-center justify-center mb-6">
                <Text className="text-5xl text-white">📷</Text>
              </View>
              <Text className="text-white text-xl font-medium mb-2">No Image Selected</Text>
              <Text className="text-gray-400">Add an image from below</Text>
            </View>
          )}

          {/* Bottom Action Buttons */}
          <View className="absolute bottom-10 left-0 right-0 px-6">
            <View className="space-y-4">
              {/* Row 1: Gallery button */}
              <TouchableOpacity
                // onPress={() => {
                //   // Add image picker logic here
                //   console.log("Pick image from gallery");

                // }}
                onPress={pickImage}
                className="w-full bg-blue-600 py-4 rounded-xl items-center"
              >
                <Text className="text-white font-bold text-lg">Choose from Gallery</Text>
              </TouchableOpacity>

              {/* Row 2: Camera button */}
              <TouchableOpacity
                onPress={() => {
                  // Add camera logic here
                  console.log("Take photo with camera");
                }}
                className="w-full bg-green-600 py-4 rounded-xl items-center mt-5"
              >
                {/* <Text className="text-white font-bold text-lg">Take Photo</Text> */}
                <CameraButton
                  onImageCaptured={(imageUri) => {
                    setImageUri(imageUri);
                    setImageModalVisible(false);
                    console.log('Image captured:', imageUri);
                  }}
                  buttonText="Take Photo"
                  className="text-white font-bold text-lg"
                />
              </TouchableOpacity>
            </View>

            {/* {imageUri && (
              <TouchableOpacity
                onPress={() => {
                  setImageUri(null);
                  setImageModalVisible(false);
                }}
                className="bg-red-500 py-4 rounded-xl items-center mt-4"
              >
                <Text className="text-white font-bold text-lg">Remove Image</Text>
              </TouchableOpacity>
            )} */}
          </View>
        </View>
      </Modal>
    </View>
  );
}
