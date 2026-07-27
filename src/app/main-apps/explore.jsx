import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Alert, Text } from 'react-native';
import * as Location from 'expo-location';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import MapView from '@/components/MapView';
import Header from '@/components/Header';
import ListStores from '@/components/ListStores';
import { style_explore } from '@/components/style_explore';
import { ListStores as StoreData } from '@/constants/list_stores';

export default function Explore() {
  const bottomSheetRef = useRef(null);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);

  const snapPoints = useMemo(() => ["35%", "50%", "90%"], []);

  const handleSheetChange = (index) => {
    if (index === -1) {
      bottomSheetRef.current?.snapToIndex(0);
    }
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Izin ditolak", "Aplikasi membutuhkan akses lokasi");
        return;
      }

      let userLocation = await Location.getCurrentPositionAsync({});
      setLocation(userLocation.coords);

      let addressData = await Location.reverseGeocodeAsync({
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
      });

      if (addressData.length > 0) {
        setAddress(addressData[0]);
      }
    })();
  }, []);

  // Marker lokasi pengguna saat ini (ditandai "Home")
  const markersAddress = useMemo(() => {
    if (!location) return [];
    return [
      {
        coordinates: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        title: "Home",
      },
    ];
  }, [location]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={style_explore.container}>
        <MapView current_location={location} markers={markersAddress} />
        <Header />
        <BottomSheet
          ref={bottomSheetRef}
          index={0}
          enablePanDownToClose
          onChange={handleSheetChange}
          snapPoints={snapPoints}
          backdropComponent={(props) => (
            <BottomSheetBackdrop
              {...props}
              opacity={0.5}
              appearsOnIndex={1}
              disappearsOnIndex={0}
            />
          )}
          backgroundStyle={{
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            backgroundColor: "white",
          }}
        >
          <BottomSheetScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>Explore Store</Text>
            {address && (
              <Text style={style_explore.subtitle}>
                Location:{" "}
                {(address?.city || address?.name || "-") +
                  ", " +
                  (address?.subregion || address?.region || "-")}
              </Text>
            )}

            <View style={{ marginTop: 20 }}>
              <ListStores stores={StoreData} />
            </View>
          </BottomSheetScrollView>
        </BottomSheet>
      </View>
    </GestureHandlerRootView>
  );
}
