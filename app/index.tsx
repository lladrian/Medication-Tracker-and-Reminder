import React, { useEffect, useState } from "react";
import { View, Image } from "react-native";
import { Redirect } from "expo-router";

export default function Index() {
  // const [showLogo, setShowLogo] = useState(true);

  // // Simulate a brief loading period to display the logo
  // useEffect(() => {
  //   const timer = setTimeout(() => setShowLogo(false), 1000); // 1s for logo display
  //   return () => clearTimeout(timer);
  // }, []);

  // if (showLogo) {
  //   return (
  //     <View className="flex-1 justify-center items-center bg-white">
  //       <View className="items-center mb-8">
  //         <Image
  //           source={require("../assets/logo.png")}
  //           style={{ width: 200, height: 200 }} // Tailwind w-30 h-30 equivalent
  //           resizeMode="contain"
  //         />
  //       </View>
  //     </View>
  //   );
  // }


  // Fallback redirect
  return <Redirect href="/guest/guest-index" />;
}
