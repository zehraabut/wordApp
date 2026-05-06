import { useTheme } from "@/app/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const { theme, isDark, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.text }]}>WordApp</Text>
        <TouchableOpacity onPress={toggleTheme} style={styles.themeBtn}>
          <Ionicons
            name={isDark ? "sunny" : "moon"}
            size={28}
            color={theme.accent}
          />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.accent },
        ]}
        activeOpacity={0.8}
        onPress={() => router.push("/select-level")}
      >
        <Text style={[styles.cardText, { color: theme.accent }]}>
          İngilizce
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  headerRow: {
    position: "absolute",
    top: 48,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    letterSpacing: 1,
  },
  themeBtn: {
    padding: 8,
  },
  card: {
    width: "100%",
    maxWidth: 280,
    borderRadius: 16,
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  cardText: {
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
