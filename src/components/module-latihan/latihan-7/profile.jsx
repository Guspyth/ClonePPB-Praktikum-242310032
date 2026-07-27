import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import FontAwesome from "@expo/vector-icons/FontAwesome";

const color_list = {
  green: "#49745e",
  cream: "#f8f6f1",
  white: "#fff",
  gray: "#9b9d9f",
};

// Menyimpan data profile di luar komponen (module-level) supaya tetap
// "diingat" walau berpindah halaman lalu kembali lagi ke Profile.
// Halaman ini di-render ulang dari nol setiap kali dibuka (bukan tab),
// jadi useState saja tidak cukup — data akan reset ke default kalau
// hanya disimpan di dalam komponen.
let savedProfile = {
  phone: "081234567890",
  email: "agusnurfajri@ibik.ac.id",
  address: "Jl. Rangga Gading No.01, Gudang, Kecamatan Bogor Tengah, Kota Bogor",
  avatarUri: null,
};

export default function Profile() {
  // Data pribadi (bagian phone/email/address dibuat editable)
  const [phone, setPhoneState] = useState(savedProfile.phone);
  const [email, setEmailState] = useState(savedProfile.email);
  const [address, setAddressState] = useState(savedProfile.address);

  // Setiap kali state berubah, simpan juga ke savedProfile (module-level)
  const setPhone = (val) => {
    savedProfile.phone = val;
    setPhoneState(val);
  };
  const setEmail = (val) => {
    savedProfile.email = val;
    setEmailState(val);
  };
  const setAddress = (val) => {
    savedProfile.address = val;
    setAddressState(val);
  };

  // State avatar & kamera
  const [avatarUri, setAvatarUriState] = useState(savedProfile.avatarUri);
  const setAvatarUri = (uri) => {
    savedProfile.avatarUri = uri;
    setAvatarUriState(uri);
  };
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  // Menampilkan pilihan: Take Photo / Choose from Gallery / Cancel
  const showImagePickerOptions = () => {
    Alert.alert("Change Avatar", "Choose an option", [
      { text: "Take Photo", onPress: handleOpenCamera },
      { text: "Choose from Gallery", onPress: pickImageFromGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  // Membuka modal kamera (minta permission dulu jika belum diizinkan)
  const handleOpenCamera = async () => {
    if (!permission || !permission.granted) {
      const { status } = await requestPermission();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Camera permission is required to take photos"
        );
        return;
      }
    }
    setIsCameraVisible(true);
  };

  // Mengambil foto dari kamera
  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        setAvatarUri(photo.uri);
        setIsCameraVisible(false);
      } catch (error) {
        console.error("Error taking picture:", error);
        Alert.alert("Error", "Failed to take picture");
      }
    }
  };

  // Mengambil gambar dari galeri
  const pickImageFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Gallery permission is required to select photos"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSaveChanges = () => {
    Alert.alert("Berhasil", "Profil berhasil diperbarui");
  };

  return (
    <View style={styles.container}>
      {/* Bagian Header Profil */}
      <TouchableOpacity onPress={showImagePickerOptions}>
        <View style={styles.avatarContainer}>
          <Image
            source={
              avatarUri
                ? { uri: avatarUri }
                : require("../../../assets/avatars/fotoorang.jpg")
            }
            style={styles.img_avatar}
            resizeMode="cover"
          />
          <View style={styles.cameraIconOverlay}>
            <FontAwesome name="camera" size={16} color="#fff" />
          </View>
        </View>
      </TouchableOpacity>
      <Text style={styles.title}>agusnurfajri</Text>
      <Text style={styles.subtitle}>242310032</Text>

      {/* Bagian Form Identitas */}
      <View style={styles.identityContainer}>
        <View style={styles.card_input}>
          <Text style={styles.label}>Phone</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            style={styles.input_text}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.card_input}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={styles.input_text}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.card_input}>
          <Text style={styles.label}>Address</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            style={styles.input_text}
            multiline={true}
          />
        </View>

        <View style={{ marginTop: 15 }}>
          <TouchableOpacity style={styles.button} onPress={handleSaveChanges}>
            <Text style={styles.button_text}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal Kamera */}
      <Modal
        visible={isCameraVisible}
        animationType="slide"
        onRequestClose={() => setIsCameraVisible(false)}
      >
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="front"
            mode="picture"
          >
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setIsCameraVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.captureButton}
                onPress={takePicture}
              >
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>

              <View style={{ width: 80 }} />
            </View>
          </CameraView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color_list.white,
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    position: "relative",
  },
  img_avatar: {
    width: 150,
    height: 150,
    borderRadius: 100,
    borderColor: "#0996d7",
    borderWidth: 4,
    padding: 2,
    backgroundColor: "#f2f2f2",
  },
  cameraIconOverlay: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: color_list.green,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  title: {
    fontWeight: "bold",
    fontSize: 32,
    marginTop: 10,
  },
  subtitle: {
    fontWeight: "bold",
    fontSize: 18,
    color: color_list.gray,
  },
  identityContainer: {
    alignSelf: "stretch",
    padding: 10,
    marginTop: 20,
  },
  card_input: {
    borderWidth: 1,
    borderColor: color_list.gray,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 10,
  },
  label: {
    color: color_list.gray,
    fontSize: 16,
  },
  input_text: {
    color: "#000",
    fontSize: 16,
    padding: 0,
  },
  button: {
    alignItems: "center",
    backgroundColor: "#0ea6d0",
    padding: 15,
    borderRadius: 10,
  },
  button_text: {
    fontSize: 18,
    color: "white",
    fontWeight: "bold",
  },
  // Kamera
  cameraContainer: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 30,
    paddingBottom: 40,
  },
  cancelButton: {
    width: 80,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff",
  },
});
