import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import { get_all_schedule } from "./../../db/schedule";
import { get_all_medication } from "./../../db/medication";
import { add_medication_log } from "./../../db/medication_logs";

import MedicineImageGallery from './../../components/ui/multi_image_medicines';
import MedicineImageGallerySingle from './../../components/ui/single_image_medicines';

import SingleSelectDropdown from './../../components/ui/single_select';


import { useFocusEffect } from "@react-navigation/native";
import { X, Pill, Clock, Calendar, AlertCircle, CalendarClock } from "lucide-react-native";


export interface MedicationLogs {
  schedule_name: string;
  schedule_status: string;
  status: string;
  created_at: string;
  image_url: string[];
  medicine: number[];
  recurring_days: string[];
  medication_reminder: string[];
}


export default function IndexScreen() {
  const [medications, setMedications] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [selectedMedication, setSelectedMedication] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [takeMedModalVisible, setTakeMedModalVisible] = useState(false);
  const [selectedMedIds, setSelectedMedIds] = useState<number[]>([]);
  const [status, setStatus] = useState<string>('taken');



  useFocusEffect(
    useCallback(() => {
      const meds = get_all_medication();
      const schedule = get_all_schedule();

      setMedications(meds);
      setSchedules(schedule)
    }, [])
  );


  const statusOptions = [
    { id: '1', label: 'Taken', value: 'taken' },
    { id: '2', label: 'Partially Taken', value: 'partial' },
    { id: '3', label: 'Missed', value: 'missed' },
    { id: '4', label: 'Skipped', value: 'skipped' },
    { id: '5', label: 'Completed', value: 'completed' },
  ];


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

  // Add or update medication
  const handleSave = () => {
    let medicationRemindersArray: string[] = [];
    let recurringDaysArray: string[] = [];
    let medicineArray: number[] = [];

    try {
      medicationRemindersArray = JSON.parse(selectedMedication.medication_reminder || '[]');
    } catch (error) {
      console.error("Error parsing medication_reminder:", error);
      medicationRemindersArray = [];
    }

    try {
      recurringDaysArray = JSON.parse(selectedMedication.recurring_days || '[]');
    } catch (error) {
      console.error("Error parsing recurring_days:", error);
      recurringDaysArray = [];
    }

    try {
      medicineArray = JSON.parse(selectedMedication.medicine || '[]');
    } catch (error) {
      console.error("Error parsing recurring_days:", error);
      medicineArray = [];
    }

    const input_data: MedicationLogs = {
      schedule_name: selectedMedication.schedule_name,
      created_at: getCurrentFormattedDateTime(),
      schedule_status: selectedMedication.status,
      status: status,
      image_url: [
        "file:///data/user/0/host.exp.exponent/cache/ImagePicker/8c459644-88c5-4aea-aefa-9d3acccb6473.jpeg",
        "file:///data/user/0/host.exp.exponent/cache/ImagePicker/8c459644-88c5-4aea-aefa-9d3acccb6473.jpeg",
        "file:///data/user/0/host.exp.exponent/cache/ImagePicker/8c459644-88c5-4aea-aefa-9d3acccb6473.jpeg",
      ],
      medicine: medicineArray,
      recurring_days: recurringDaysArray,
      medication_reminder: medicationRemindersArray
    };

    console.log(input_data)
    add_medication_log(input_data);
    Alert.alert("Added!", `${selectedMedication.schedule_name} added successfully.`);

    setStatus("")
    setSelectedMedication(null);
    setTakeMedModalVisible(false);
  };



  const handleItemPress = (medication: any) => {
    let medicineArray: number[] = [];

    try {
      medicineArray = JSON.parse(medication.medicine || '[]');
    } catch (error) {
      console.error("Error parsing recurring_days:", error);
      medicineArray = [];
    }

    setSelectedMedication(medication);
    setDetailModalVisible(true);
    setSelectedMedIds(medicineArray)
  };


  const DEFAULT_PILL_IMAGE = "https://cdn-icons-png.flaticon.com/512/2785/2785482.png";

  const getDaysLabel = (daysArray: string[]) => {
    if (!daysArray || daysArray.length === 0) return "No specific days";
    if (daysArray.length === 7) return "Every day";
    if (daysArray.length === 5 &&
      daysArray.includes("monday") &&
      daysArray.includes("tuesday") &&
      daysArray.includes("wednesday") &&
      daysArray.includes("thursday") &&
      daysArray.includes("friday")) {
      return "Weekdays";
    }
    if (daysArray.length === 2 &&
      daysArray.includes("saturday") &&
      daysArray.includes("sunday")) {
      return "Weekends";
    }
    return daysArray.map(day => {
      const dayNames: { [key: string]: string } = {
        monday: "Mon",
        tuesday: "Tue",
        wednesday: "Wed",
        thursday: "Thu",
        friday: "Fri",
        saturday: "Sat",
        sunday: "Sun"
      };
      return dayNames[day] || day;
    }).join(", ");
  };

  const getFormattedTime = (timeArray: string[]) => {
    if (!timeArray || timeArray.length === 0) return "No specific times";
    return timeArray.map(t => {
      // Convert 24h to 12h format if needed
      const [hours, minutes] = t.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    }).join(", ");
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Recently added";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  function formatTime24to12(time24: string): string {
    if (!time24 || !time24.includes(':')) return time24;

    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const min = minutes || '00';

    if (hour === 0) {
      return `12:${min} AM`;
    } else if (hour === 12) {
      return `12:${min} PM`;
    } else if (hour < 12) {
      return `${hour}:${min} AM`;
    } else {
      return `${hour - 12}:${min} PM`;
    }
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="mt-5 px-6 bg-white">
        <Text className="text-3xl font-bold text-gray-900">
          Your Medications
        </Text>
        <Text className="text-gray-500 mt-1">
          {schedules.length} medication{schedules.length !== 1 ? 's' : ''} tracked
        </Text>
      </View>

      {schedules.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            <Pill size={80} color="#9CA3AF" />
            <Text className="text-2xl font-bold text-gray-400 mt-6">
              No medications yet
            </Text>
            <Text className="text-gray-400 text-center mt-3 px-4">
              Add your first medication to start tracking your health journey
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={schedules}
          keyExtractor={(item) => item.id.toString()}
          contentContainerClassName="p-4"
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const recurringDays = typeof item.recurring_days === 'string'
              ? JSON.parse(item.recurring_days || '[]')
              : item.recurring_days || [];
            const reminders = typeof item.medication_reminder === 'string'
              ? JSON.parse(item.medication_reminder || '[]')
              : item.medication_reminder || [];

            return (
              <TouchableOpacity
                className={`mb-4 rounded-2xl overflow-hidden bg-white shadow-lg border border-gray-100 ${index === 0 ? 'mt-2' : ''}`}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.8}
              >
                <View className="p-5">
                  <View className="flex-row items-start">
                    {/* Centered Medicine Image */}
                    <View className="justify-center items-center w-20 h-20 pt-2">
                      <MedicineImageGallerySingle
                        selectedImages={item.medicine}
                        onImagesChange={item.medicine}
                        // availableImages={medications}
                        availableImages={medications.filter(med =>
                          item.medicine && item.medicine.includes(med.id)
                        )}
                        maxDisplay={1}
                        editable={false}
                      />
                    </View>

                    <View className="flex-1 ml-4">
                      <View className="flex-row justify-between items-start">
                        <Text className="text-xl font-bold text-gray-900 flex-1" numberOfLines={1}>
                          {item.schedule_name}
                        </Text>
                        {/* <View className="bg-blue-50 px-3 py-1 rounded-full">
                          <Text className="text-blue-700 font-semibold text-sm">
                            {item.dosage}
                          </Text>
                        </View> */}
                      </View>

                      <View className="mt-3 space-y-2">
                        {reminders.length > 0 && (
                          <View className="flex-row items-center">
                            <Clock size={14} color="#6B7280" />
                            <Text className="text-gray-600 text-sm ml-2" numberOfLines={1}>
                              {getFormattedTime(reminders)}
                            </Text>
                          </View>
                        )}

                        {recurringDays.length > 0 && (
                          <View className="flex-row items-center">
                            <Calendar size={14} color="#6B7280" />
                            <Text className="text-gray-600 text-sm ml-2" numberOfLines={1}>
                              {getDaysLabel(recurringDays)}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </View>

                <View className="bg-gray-50 px-5 py-3 flex-row justify-between items-center border-t border-gray-100">
                  <View className="flex-row items-center">
                    <Text className="text-gray-900 text-xs font-extrabold">{item.status?.toUpperCase()}</Text>
                  </View>
                  <Text className="text-gray-400 text-xs">
                    Added {formatDate(item.created_at)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}

      <Modal
        animationType="fade"
        transparent={true}
        visible={takeMedModalVisible}
        onRequestClose={() => setTakeMedModalVisible(false)}
      >
        {/* Dark semi-transparent backdrop */}
        <TouchableOpacity
          activeOpacity={1}
          className="flex-1 justify-center items-center bg-black/60"
          onPress={() => setTakeMedModalVisible(false)}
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
                  Take Medicine
                </Text>

                <Text className="text-white/90 text-center mt-1 text-xl">
                  {selectedMedication?.schedule_name}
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
                    {/* {editingId && (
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
                    )} */}
                    {/* Medication Name Input */}
                    {/* <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Schedue Name</Text>
                      <TextInput
                        placeholder="Schedule Name"
                        className="border-2 border-gray-200 rounded-xl p-4 bg-gray-50 text-gray-800 font-medium"
                        value={name}
                        onChangeText={setName}
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                    */}

                    <View>
                      <Text className="text-gray-700 font-semibold mb-2 ml-1">Status</Text>
                      <SingleSelectDropdown
                        options={statusOptions}
                        selectedValue={status}
                        onValueChange={setStatus}
                      />
                    </View>

                    {/* <View>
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
                    </View> */}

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

                    {/* Cancel Button */}
                    <TouchableOpacity
                      className="bg-gray-400 px-6 py-4 rounded-xl shadow-lg active:opacity-90 mt-5"
                      onPress={() => setTakeMedModalVisible(false)}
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



      {/* Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={detailModalVisible}
        // onRequestClose={() => setDetailModalVisible(false)}
        onRequestClose={() => {
          setDetailModalVisible(false);
          setSelectedMedIds([]);
        }}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[90vh]">
            <View className="items-center py-3">
              <View className="w-12 h-1 bg-gray-300 rounded-full" />
            </View>

            <ScrollView className="max-h-[85vh]" showsVerticalScrollIndicator={false}>
              <View className="p-6 space-y-6">
                <View className="space-y-3 mb-4">
                  {/* Convert medication object to array format for MedicineImageGallery */}
                  <MedicineImageGallery
                    selectedImages={selectedMedication?.medicine} // Pass array of IDs
                    onImagesChange={() => { }} // Empty function since editable is false
                    // availableImages={medications}
                    availableImages={medications.filter(med =>
                      selectedMedication?.medicine && selectedMedication?.medicine.includes(med.id)
                    )}
                    maxDisplay={5}
                    editable={false}
                  />
                </View>

                <View className="space-y-3 mb-2">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center space-x-3">
                      <View className="w-12 h-12 mr-2 bg-blue-100 rounded-2xl items-center justify-center">
                        <CalendarClock size={28} color="#3B82F6" />
                      </View>
                      <View>
                        <Text className="text-gray-500 text-sm font-medium uppercase tracking-wider">
                          Schedule Name
                        </Text>
                        <Text className="text-black text-2xl font-bold tracking-tight">
                          {selectedMedication?.schedule_name || "No Name"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View className="flex-row space-x-4">
                  <View className="flex-1 bg-blue-50 p-4 rounded-2xl">
                    <Clock size={20} color="#3B82F6" />
                    <Text className="text-gray-500 text-sm font-medium mt-2">Frequency</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-1">
                      {selectedMedication?.medication_reminder &&
                        JSON.parse(selectedMedication.medication_reminder || '[]').length || 0} times/day
                    </Text>
                  </View>

                  <View className="flex-1 bg-green-50 p-4 rounded-2xl">
                    <Calendar size={20} color="#10B981" />
                    <Text className="text-gray-500 text-sm font-medium mt-2">Days</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-1">
                      {selectedMedication?.recurring_days &&
                        JSON.parse(selectedMedication.recurring_days || '[]').length || 0} days/week
                    </Text>
                  </View>
                </View>

                {/* Schedule Section */}
                <View>
                  <Text className="text-gray-900 text-xl font-bold mb-4">
                    Schedule Details
                  </Text>

                  {selectedMedication?.medication_reminder &&
                    JSON.parse(selectedMedication.medication_reminder || '[]').length > 0 && (
                      <View className="mb-4">
                        <View className="mb-4 flex-row items-center">
                          <Clock size={16} color="#6B7280" />
                          <Text className="text-gray-700 font-medium ml-2">
                            Daily Reminders
                          </Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                          {JSON.parse(selectedMedication.medication_reminder).map((time: string, index: number) => (
                            <View key={index} className="bg-gray-100 px-3 py-2 rounded-lg">
                              <Text className="text-gray-800 font-medium">{formatTime24to12(time)}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                  {selectedMedication?.recurring_days &&
                    JSON.parse(selectedMedication.recurring_days || '[]').length > 0 && (
                      <View>
                        <View className="mb-4 flex-row items-center">
                          <Calendar size={16} color="#6B7280" />
                          <Text className="text-gray-700 font-medium ml-2">
                            Recurring Days
                          </Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                          {JSON.parse(selectedMedication.recurring_days).map((day: string, index: number) => (
                            <View key={index} className="bg-blue-100 px-3 py-2 rounded-lg">
                              <Text className="text-blue-800 font-medium capitalize">{day}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                </View>

                {/* Notes Section */}
                {/* <View className="bg-yellow-50 p-4 rounded-2xl">
            <View className="flex-row items-center mb-2">
              <AlertCircle size={18} color="#F59E0B" />
              <Text className="text-yellow-800 font-medium ml-2">Important Note</Text>
            </View>
            <Text className="text-yellow-700">
              Take this medication as prescribed by your healthcare provider. 
              Do not skip doses or stop taking without consulting your doctor.
            </Text>
          </View> */}
              </View>
            </ScrollView>

            <View className="p-6 border-t border-gray-200">
              <TouchableOpacity
                className="bg-green-500 py-4 mb-8 rounded-xl items-center"
                onPress={() => {
                  setDetailModalVisible(false);
                  setTakeMedModalVisible(true);
                }}
                activeOpacity={0.8}
              >
                <Text className="text-white font-bold text-lg">
                  Take Medicine
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-gray-900 py-4 rounded-xl items-center"
                onPress={() => {
                  setDetailModalVisible(false);
                  setSelectedMedIds([]);
                }}
                activeOpacity={0.8}
              >
                <Text className="text-white font-bold text-lg">
                  Close Details
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Full Screen Image Modal */}
      {/* <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View className="flex-1 bg-black">
          <View className="absolute top-12 left-0 right-0 z-10 flex-row justify-between items-center px-6">
            <TouchableOpacity
              onPress={() => setImageModalVisible(false)}
              className="w-12 h-12 bg-black/50 rounded-full items-center justify-center"
              activeOpacity={0.7}
            >
              <X color="white" size={28} />
            </TouchableOpacity>
            <Text className="text-white font-bold text-lg">
              {selectedMedication?.name}
            </Text>
            <View className="w-12" />
          </View>

          {selectedMedication?.image_url ? (
            <Image
              source={{ uri: selectedMedication.image_url }}
              className="flex-1"
              resizeMode="contain"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Image
                source={{ uri: DEFAULT_PILL_IMAGE }}
                className="w-72 h-72"
                resizeMode="contain"
              />
              <Text className="text-white text-xl mt-6">
                Default Medication Image
              </Text>
            </View>
          )}
        </View>
      </Modal> */}
    </View>
  );
}