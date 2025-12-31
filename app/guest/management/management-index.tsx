import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import {
  Bell,
  HelpCircle,
  LogOut,
  MapPin,
  Shield,
  User,
  X,
  Users,
  BarChart3,
  Settings,
  Building,
  Truck,
  Calendar,
  Heart,
  Pill,
  FileText,
} from "lucide-react-native";
import { Link, useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

export default function ManagementSelectionScreen() {
  const router = useRouter();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // Any initialization code
    }, [])
  );


  const managementOptions = [
    // {
    //   id: "patients",
    //   title: "Patient Management",
    //   description: "Manage patient profiles, medications, and treatment plans",
    //   icon: Users,
    //   color: "#3B82F6", // Blue
    //   route: "/management/patients",
    //   available: true,
    // },
    {
      id: "medications",
      title: "Medication Management",
      description: "Add, edit, and manage medication inventory",
      icon: Pill, // You'll need to import Pill icon or use another
      color: "#10B981", // Green
      route: "guest/management/medication_management/management-manage",
      available: true,
    },
    {
      id: "schedules",
      title: "Schedule Management",
      description: "Manage medication schedules and reminders",
      icon: Calendar,
      color: "#8B5CF6", // Purple
      route: "guest/management/schedule_management/management-manage",
      available: true,
    },
    // {
    //   id: "reports",
    //   title: "Health Reports & Analytics",
    //   description: "View patient adherence and health statistics",
    //   icon: BarChart3,
    //   color: "#F59E0B", // Amber
    //   route: "/management/reports",
    //   available: true,
    // },
    // {
    //   id: "caregivers",
    //   title: "Caregiver Management",
    //   description: "Manage caregiver assignments and permissions",
    //   icon: Heart, // or Users icon
    //   color: "#EF4444", // Red
    //   route: "/management/caregivers",
    //   available: false,
    //   comingSoon: true,
    // },
    // {
    //   id: "alerts",
    //   title: "Alert Management",
    //   description: "Configure medication alerts and notifications",
    //   icon: Bell,
    //   color: "#EC4899", // Pink
    //   route: "/management/alerts",
    //   available: true,
    // },
    // {
    //   id: "settings",
    //   title: "System Settings",
    //   description: "Configure application preferences",
    //   icon: Settings,
    //   color: "#6B7280", // Gray
    //   route: "/management/system-settings",
    //   available: true,
    // },
    // {
    //   id: "prescriptions",
    //   title: "Prescription Management",
    //   description: "Manage doctor prescriptions and refills",
    //   icon: FileText, // or Clipboard icon
    //   color: "#06B6D4", // Cyan
    //   route: "/management/prescriptions",
    //   available: false,
    //   comingSoon: true,
    // },
  ];

  return (
    <View className="flex-1 bg-white">
      <ScrollView className="flex-1">
        <View className="p-4 space-y-6">
          {/* Management Options Grid */}
          <View>
            <View className="space-y-6">
              {managementOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <Link
                    key={option.id}
                    href={option.available ? option.route : "#" as any}
                    asChild
                    disabled={!option.available}
                  >
                    <TouchableOpacity
                      className={`border border-gray-300 rounded-lg p-4 mt-4 ${!option.available ? "opacity-60" : ""}`}
                      disabled={!option.available}
                    >
                      <View className="flex-row items-center">
                        <View
                          className="w-10 h-10 rounded-lg items-center justify-center mr-4"
                          style={{ backgroundColor: `${option.color}15` }}
                        >
                          <Icon size={20} color={option.color} />
                        </View>
                        <View className="flex-1">
                          <View className="flex-row items-center">
                            <Text className="font-bold text-gray-800">
                              {option.title}
                            </Text>
                            {/* {option.comingSoon && (
                              <View className="ml-2 bg-amber-100 px-2 py-0.5 rounded-full">
                                <Text className="text-amber-700 text-xs font-medium">COMING SOON</Text>
                              </View>
                            )} */}
                          </View>
                          <Text className="text-gray-600 text-sm mt-1">
                            {option.description}
                          </Text>
                        </View>
                        <View className="ml-2">
                          <Text className="text-gray-400">{">"}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </Link>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}