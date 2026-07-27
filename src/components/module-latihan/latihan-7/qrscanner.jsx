import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ListBook } from "@/constants/list_books";

const color_list = {
  green: "#49745e",
  cream: "#f8f6f1",
  white: "#fff",
};

export default function QrScanner() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  // Mengambil id buku dari isi QR Code.
  // Mendukung format sederhana (angka: "1", "2", ...) maupun JSON ({"bookId": 1}).
  const extractBookId = (data) => {
    const trimmed = data.trim();

    if (/^\d+$/.test(trimmed)) {
      return Number(trimmed);
    }

    try {
      const parsed = JSON.parse(trimmed);
      if (parsed?.bookId) return Number(parsed.bookId);
      if (parsed?.id) return Number(parsed.id);
    } catch (e) {
      // bukan JSON, abaikan
    }

    return null;
  };

  const handleBarcodeScanned = ({ data }) => {
    if (scanned) return; // cegah trigger berkali-kali
    setScanned(true);

    const bookId = extractBookId(data);
    const book = bookId ? ListBook.find((b) => b.id === bookId) : null;

    if (book) {
      Alert.alert(
        "QR Code Terdeteksi",
        `Buku ditemukan: ${book.title}`,
        [
          {
            text: "Lihat Detail",
            onPress: () => {
              router.push(`/books/${book.id}`);
              setScanned(false);
            },
          },
          {
            text: "Scan Lagi",
            style: "cancel",
            onPress: () => setScanned(false),
          },
        ]
      );
    } else {
      Alert.alert(
        "QR Code Tidak Dikenali",
        "QR code ini tidak sesuai dengan data buku manapun.",
        [{ text: "Scan Lagi", onPress: () => setScanned(false) }]
      );
    }
  };

  // Belum meminta permission
  if (!permission) {
    return <View style={styles.container} />;
  }

  // Permission ditolak
  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.center]}>
        <Ionicons name="camera-outline" size={64} color={color_list.green} />
        <Text style={styles.permissionText}>
          Aplikasi membutuhkan akses kamera untuk memindai QR Code buku.
        </Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Izinkan Kamera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      >
        <View style={styles.overlay}>
          <Text style={styles.title}>Scan QR Code Buku</Text>
          <View style={styles.frame} />
          <Text style={styles.hint}>
            Arahkan kamera ke QR Code pada sampul/label buku
          </Text>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 30,
  },
  frame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: color_list.white,
    borderRadius: 16,
  },
  hint: {
    color: "#fff",
    marginTop: 30,
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  permissionText: {
    color: "#000",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  button: {
    backgroundColor: color_list.green,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
