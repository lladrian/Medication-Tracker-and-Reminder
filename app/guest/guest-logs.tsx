import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
} from "react-native";
import { get_all_medication_log } from "../../db/medication_logs";
import { get_all_medication_for_logs } from "./../../db/medication";

import MedicineImageGallery from '../../components/ui/multi_image_medicines';
import MedicineImageGallerySingle from '../../components/ui/single_image_medicines';
import ProofImageGallerySingle  from '../../components/ui/single_proof_image';





import { useFocusEffect } from "@react-navigation/native";
import { X, Pill, Clock, Calendar, AlertCircle, CalendarClock } from "lucide-react-native";

export default function IndexScreen() {
  const [logs, setLogs] = useState<any[]>([]);
  const [meds, setMeds] = useState<any[]>([]);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedMedIds, setSelectedMedIds] = useState<number[]>([]);

  useFocusEffect(
    useCallback(() => {
      const logsData = get_all_medication_log();
      const medsData = get_all_medication_for_logs();

      setLogs(logsData || []);
      setMeds(medsData || []);
    }, [])
  );

  const handleItemPress = (log: any) => {
    let medicineArray: number[] = [];

    try {
      medicineArray = JSON.parse(log?.medicine || '[]');
    } catch (error) {
      console.error("Error parsing medicine:", error);
      medicineArray = [];
    }

    setSelectedLog(log || null);
    setDetailModalVisible(true);
    setSelectedMedIds(medicineArray);
  };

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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime24to12 = (time24: string): string => {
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
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'taken': return 'bg-green-100 text-green-800';
      case 'missed': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <View className="mt-5 px-6 bg-white">
        <Text className="text-3xl font-bold text-gray-900">
          Medication Logs
        </Text>
        <Text className="text-gray-500 mt-1">
          {logs?.length || 0} log{logs?.length !== 1 ? 's' : ''} recorded
        </Text>
      </View>

      {(!logs || logs.length === 0) ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            <Pill size={80} color="#9CA3AF" />
            <Text className="text-2xl font-bold text-gray-400 mt-6">
              No logs yet
            </Text>
            <Text className="text-gray-400 text-center mt-3 px-4">
              Your medication logs will appear here after you take medications
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
          contentContainerClassName="p-4"
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            if (!item) return null;
            
            const recurringDays = typeof item?.recurring_days === 'string'
              ? JSON.parse(item?.recurring_days || '[]')
              : item?.recurring_days || [];
            const reminders = typeof item?.medication_reminder === 'string'
              ? JSON.parse(item?.medication_reminder || '[]')
              : item?.medication_reminder || [];
            const medicines = typeof item?.medicine === 'string'
              ? JSON.parse(item?.medicine || '[]')
              : item?.medicine || [];

            return (
              <TouchableOpacity
                className={`mb-4 rounded-2xl overflow-hidden bg-white shadow-lg border border-gray-100 ${index === 0 ? 'mt-2' : ''}`}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.8}
              >
                <View className="p-5">
                  <View className="flex-row items-start">
                    <View className="justify-center items-center w-20 h-20 pt-2">
                      <MedicineImageGallerySingle
                        selectedImages={medicines}
                        onImagesChange={() => {}}
                        availableImages={meds?.filter(med =>
                          medicines && med?.id && medicines.includes(med.id)
                        ) || []}
                        maxDisplay={1}
                        editable={false}
                      />
                    </View>

                    <View className="flex-1 ml-4">
                      <View className="flex-row justify-between items-start">
                        <Text className="text-xl font-bold text-gray-900 flex-1" numberOfLines={1}>
                          {item?.schedule_name || "No Name"}
                        </Text>
                        <View className={`px-3 py-1 rounded-full ${getStatusColor(item?.status || '')}`}>
                          <Text className="font-semibold text-sm">
                            {(item?.status || 'UNKNOWN')?.toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      <View className="mt-3 space-y-2">
                        {reminders?.length > 0 && (
                          <View className="flex-row items-center">
                            <Clock size={14} color="#6B7280" />
                            <Text className="text-gray-600 text-sm ml-2" numberOfLines={1}>
                              Scheduled: {getFormattedTime(reminders)}
                            </Text>
                          </View>
                        )}

                        {recurringDays?.length > 0 && (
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
                  <Text className="text-gray-400 text-xs">
                    Logged at: {formatDate(item?.created_at || '')}
                  </Text>
                  <Text className="text-gray-400 text-xs">
                    Schedule: {item?.schedule_status?.toUpperCase() || "N/A"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={detailModalVisible}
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
                <View className="flex-row justify-center">
                  <View className={`px-4 py-2 rounded-full ${getStatusColor(selectedLog?.status || '')}`}>
                    <Text className="font-bold text-lg">
                      {(selectedLog?.status || 'UNKNOWN')?.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View className="space-y-3 mb-4">
                  <MedicineImageGallery
                    selectedImages={selectedLog?.medicine || []}
                    onImagesChange={() => { }}
                    availableImages={meds?.filter(med =>
                      selectedLog?.medicine && med?.id && selectedLog.medicine.includes(med.id)
                    ) || []}
                    maxDisplay={5}
                    editable={false}
                  />
                </View>

                {selectedLog?.image_url && (
                  <View className="bg-gray-50 p-4 rounded-2xl">
                    <Text className="text-gray-700 font-medium mb-2">Proof Image:</Text>
                    <View className="items-center">
                      <ProofImageGallerySingle
                        imageUrl={selectedLog?.image_url}
                        editable={false}
                      />
                    </View>
                  </View>
                )}
                
                <View className="space-y-3 mb-2 mt-4">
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
                          {selectedLog?.schedule_name || "No Name"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View className="flex-row space-x-4">
                  <View className="flex-1 bg-blue-50 p-4 rounded-2xl">
                    <Clock size={20} color="#3B82F6" />
                    <Text className="text-gray-500 text-sm font-medium mt-2">Logged Time</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-1">
                      {selectedLog?.created_at ? formatDate(selectedLog.created_at) : 'Unknown'}
                    </Text>
                  </View>

                  <View className="flex-1 bg-green-50 p-4 rounded-2xl">
                    <Calendar size={20} color="#10B981" />
                    <Text className="text-gray-500 text-sm font-medium mt-2">Frequency</Text>
                    <Text className="text-gray-900 font-bold text-lg mt-1">
                      {selectedLog?.medication_reminder &&
                        JSON.parse(selectedLog?.medication_reminder || '[]').length || 0} times/day
                    </Text>
                  </View>
                </View>

                <View className="mt-2">
                  {/* <Text className="text-gray-900 text-xl font-bold mb-4">
                    Original Schedule
                  </Text> */}

                  {selectedLog?.medication_reminder &&
                    JSON.parse(selectedLog?.medication_reminder || '[]').length > 0 && (
                      <View className="mb-4">
                        <View className="mb-4 flex-row items-center">
                          <Clock size={16} color="#6B7280" />
                          <Text className="text-gray-700 font-medium ml-2">
                            Scheduled Times
                          </Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                          {JSON.parse(selectedLog?.medication_reminder || '[]').map((time: string, index: number) => (
                            <View key={index} className="bg-gray-100 px-3 py-2 rounded-lg">
                              <Text className="text-gray-800 font-medium">{formatTime24to12(time || '')}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                  {selectedLog?.recurring_days &&
                    JSON.parse(selectedLog?.recurring_days || '[]').length > 0 && (
                      <View>
                        <View className="mb-4 flex-row items-center">
                          <Calendar size={16} color="#6B7280" />
                          <Text className="text-gray-700 font-medium ml-2">
                            Recurring Days
                          </Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                          {JSON.parse(selectedLog?.recurring_days || '[]').map((day: string, index: number) => (
                            <View key={index} className="bg-blue-100 px-3 py-2 rounded-lg">
                              <Text className="text-blue-800 font-medium capitalize">{day || ''}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                </View>
              </View>
            </ScrollView>

            <View className="p-6 border-t border-gray-200">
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
    </View>
  );
}