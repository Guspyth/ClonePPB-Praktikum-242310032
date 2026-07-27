import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Speech from "expo-speech";
import QRCode from "react-native-qrcode-svg";
import { ListBook } from "@/constants/list_books";
import { color_list } from "@/components/module-latihan/latihan-4/styles/styles";

export default function Detail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  // Mencari buku berdasarkan id dari parameter URL
  const book = ListBook.find((book) => book.id === Number(id));

  // ================= Latihan 3 BAB 7: Text-to-Speech (Audiobook) =================
  // Teks yang akan dibacakan: gunakan cerita lengkap jika ada, fallback ke sinopsis.
  const fullText = book ? book.story || book.sinopsis : "";

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [highlightRange, setHighlightRange] = useState(null); // {start, end} pada fullText

  // expo-speech tidak konsisten mendukung pause/resume native di semua platform,
  // jadi "pause" disimulasikan dengan menghentikan speech dan menyimpan posisi
  // (offset karakter) terakhir yang dibacakan, lalu melanjutkan dari situ saat Play ditekan lagi.
  const offsetRef = useRef(0);

  useEffect(() => {
    // Pastikan suara berhenti saat keluar dari halaman ini
    return () => {
      Speech.stop();
    };
  }, []);

  const speakFrom = (startOffset) => {
    const textToSpeak = fullText.slice(startOffset);
    if (!textToSpeak) return;

    Speech.speak(textToSpeak, {
      language: "id-ID",
      onBoundary: (event) => {
        setHighlightRange({
          start: startOffset + event.charIndex,
          end: startOffset + event.charIndex + event.charLength,
        });
      },
      onDone: () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setHighlightRange(null);
        offsetRef.current = 0;
      },
      onStopped: () => {},
      onError: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
    });

    setIsSpeaking(true);
    setIsPaused(false);
  };

  const handlePlayPause = () => {
    if (isSpeaking) {
      // Pause: hentikan speech, simpan posisi terakhir untuk dilanjutkan nanti
      Speech.stop();
      if (highlightRange) offsetRef.current = highlightRange.start;
      setIsSpeaking(false);
      setIsPaused(true);
      return;
    }

    // Play: mulai dari awal, atau lanjutkan dari posisi terakhir jika sedang paused
    const startFrom = isPaused ? offsetRef.current : 0;
    if (!isPaused) {
      offsetRef.current = 0;
      setHighlightRange(null);
    }
    speakFrom(startFrom);
  };

  const handleStop = () => {
    Speech.stop();
    setIsSpeaking(false);
    setIsPaused(false);
    setHighlightRange(null);
    offsetRef.current = 0;
  };

  const renderStoryText = () => {
    if (!highlightRange) {
      return <Text style={styles.storyText}>{fullText}</Text>;
    }
    const { start, end } = highlightRange;
    return (
      <Text style={styles.storyText}>
        {fullText.slice(0, start)}
        <Text style={styles.highlightedText}>{fullText.slice(start, end)}</Text>
        {fullText.slice(end)}
      </Text>
    );
  };
  // ================= End Latihan 3 BAB 7 =================

  if (!book) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Buku tidak ditemukan.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={"light-content"} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER dengan tombol back */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
        </View>

        {/* COVER BUKU */}
        <View style={styles.coverContainer}>
          <Image source={book.img} style={styles.coverImg} resizeMode="cover" />
        </View>

        {/* INFO BUKU */}
        <View style={styles.infoContainer}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>{book.author}</Text>

          {/* RATING */}
          <View style={styles.ratingRow}>
            <AntDesign name="star" size={16} color={color_list.orange} />
            <Text style={styles.rating}>{book.rating} / 5.0</Text>
          </View>

          {/* SINOPSIS */}
          <Text style={styles.sectionTitle}>SINOPSIS</Text>
          <Text style={styles.sinopsis}>{book.sinopsis}</Text>

          {/* AUDIOBOOK - Latihan 3 BAB 7: Text-to-Speech */}
          <View style={styles.audiobookHeader}>
            <Text style={styles.sectionTitle}>AUDIOBOOK</Text>
            <View style={styles.audioControls}>
              <TouchableOpacity
                style={styles.audioBtn}
                onPress={handlePlayPause}
              >
                <Ionicons
                  name={isSpeaking ? "pause" : "play"}
                  size={18}
                  color="white"
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.audioBtn,
                  styles.audioStopBtn,
                  !isSpeaking && !isPaused && styles.audioBtnDisabled,
                ]}
                onPress={handleStop}
                disabled={!isSpeaking && !isPaused}
              >
                <Ionicons name="stop" size={18} color="white" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.storyBox}>{renderStoryText()}</View>

          {/* QR CODE - untuk testing fitur QR Scanner (Latihan 2 BAB 7) */}
          <Text style={styles.sectionTitle}>QR CODE BUKU INI</Text>
          <View style={styles.qrBox}>
            <QRCode value={String(book.id)} size={150} />
            <Text style={styles.qrHint}>
              Scan QR ini dengan fitur QR Scanner untuk membuka halaman ini
            </Text>
          </View>

          {/* TOMBOL */}
          {book.is_free ? (
            <TouchableOpacity style={styles.btnRead}>
              <Ionicons name="book-outline" size={18} color="white" />
              <Text style={styles.btnText}>Read Book</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.btnSubscribe}>
              <Ionicons name="ribbon-outline" size={18} color="white" />
              <Text style={styles.btnText}>Subscribe</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f6f1",
  },
  header: {
    backgroundColor: "#49745e",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  coverContainer: {
    backgroundColor: "#49745e",
    alignItems: "center",
    paddingBottom: 30,
    paddingTop: 10,
  },
  coverImg: {
    width: 150,
    height: 220,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  infoContainer: {
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "black",
    textAlign: "center",
    marginBottom: 6,
  },
  author: {
    fontSize: 14,
    color: "gray",
    textAlign: "center",
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    gap: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: "600",
    color: "black",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "black",
    marginBottom: 8,
    letterSpacing: 1,
  },
  sinopsis: {
    fontSize: 13,
    color: "#555",
    lineHeight: 20,
    marginBottom: 30,
  },
  audiobookHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  audioControls: {
    flexDirection: "row",
    gap: 10,
  },
  audioBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: color_list.green,
    justifyContent: "center",
    alignItems: "center",
  },
  audioStopBtn: {
    backgroundColor: color_list.orange,
  },
  audioBtnDisabled: {
    opacity: 0.4,
  },
  storyBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#eee",
  },
  qrBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  qrHint: {
    fontSize: 12,
    color: "#888",
    marginTop: 12,
    textAlign: "center",
  },
  storyText: {
    fontSize: 13,
    color: "#555",
    lineHeight: 22,
  },
  highlightedText: {
    backgroundColor: "#e8ab3055",
    color: "#000",
    fontWeight: "600",
  },
  btnRead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#49745e",
    paddingVertical: 14,
    borderRadius: 30,
    gap: 8,
  },
  btnSubscribe: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e8ab30",
    paddingVertical: 14,
    borderRadius: 30,
    gap: 8,
  },
  btnText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
