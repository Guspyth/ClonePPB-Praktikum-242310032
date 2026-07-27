import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router'; // Asumsi menggunakan expo-router
import { Ionicons } from '@expo/vector-icons';
import { style_explore } from './style_explore';

const Header = () => {
  const router = useRouter();

  return (
    <SafeAreaView style={style_explore.headerContainer} edges={["top"]}>
      <View style={style_explore.headerContent}>
        <TouchableOpacity onPress={() => router.push("/main-apps")}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Header;