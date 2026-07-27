import { StyleSheet } from "react-native";

export const color_list = {
  green: "#49745e",
  orange: "#e8ab30",
  cream: "#f8f6f1",
  white: "#fff",
  gray: "#9b9d9f",
};

export const style_explore = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapFallback: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: color_list.cream,
    paddingHorizontal: 20,
  },
  mapFallbackText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    color: color_list.green,
  },
  mapFallbackSubtext: {
    fontSize: 14,
    color: "gray",
    marginTop: 5,
    textAlign: "center",
  },
  mapFallbackHint: {
    fontSize: 12,
    color: "gray",
    marginTop: 10,
    fontStyle: "italic",
    textAlign: "center",
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  subtitle: {
    fontSize: 13,
    color: "gray",
    marginTop: 4,
    marginBottom: 10,
  },
});
