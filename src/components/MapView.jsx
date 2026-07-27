import React, { useState } from 'react';
import { View, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { color_list, style_explore } from './style_explore';

// expo-maps tidak memiliki implementasi untuk web, dan TIDAK didukung sama
// sekali di aplikasi Expo Go (butuh development build). Me-require modul ini
// bisa langsung crash saat import, jadi dibungkus try/catch supaya aplikasi
// tidak ikut down — cukup tampilkan fallback di halaman Explore saja.
let AppleMaps, GoogleMaps;
let mapsAvailable = false;
if (Platform.OS !== 'web') {
  try {
    const ExpoMaps = require('expo-maps');
    AppleMaps = ExpoMaps.AppleMaps;
    GoogleMaps = ExpoMaps.GoogleMaps;
    mapsAvailable = true;
  } catch (e) {
    mapsAvailable = false;
  }
}

const MapView = ({ current_location, markers = [] }) => {
  const cameraPosition = {
    coordinates: {
      latitude: current_location?.latitude,
      longitude: current_location?.longitude,
    },
    zoom: 13,
  };

  const [mapError, setMapError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (Platform.OS === "web" || !mapsAvailable) {
    return (
      <View style={[style_explore.map, style_explore.mapFallback]}>
        <Ionicons name="map-outline" size={80} color={color_list.green} />
        <Text style={style_explore.mapFallbackText}>Map View Unavailable</Text>
        <Text style={style_explore.mapFallbackSubtext}>
          {Platform.OS === "web"
            ? "Maps are only available on Android and iOS devices"
            : "expo-maps requires a development build and is not supported in Expo Go"}
        </Text>
        <Text style={style_explore.mapFallbackHint}>
          Please run this app on a mobile device or emulator
        </Text>
      </View>
    );
  }

  if (Platform.OS === "ios") {
    return (
      <AppleMaps.View
        style={{ flex: 1 }}
        cameraPosition={cameraPosition}
        markers={markers}
        showsUserLocation={true}
        showsCompass={true}
      />
    );
  } else if (Platform.OS === "android") {
    return (
      <GoogleMaps.View
        style={{ flex: 1 }}
        cameraPosition={cameraPosition}
        markers={markers}
        showsUserLocation={true}
        showsCompass={true}
      />
    );
  }

  return (
    <View style={[style_explore.map, style_explore.mapFallback]}>
      <Ionicons name="map-outline" size={80} color={color_list.green} />
      <Text style={style_explore.mapFallbackText}>Map View Unavailable</Text>
      <Text style={style_explore.mapFallbackSubtext}>Unsupported platform</Text>
    </View>
  );
};

export default MapView;
