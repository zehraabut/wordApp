import { useTheme } from "@/app/context/ThemeContext";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const levels = [
  { id: "A1", desc: "Beginner" },
  { id: "A2", desc: "Elementary" },
  { id: "B1", desc: "Intermediate" },
  { id: "B2", desc: "Upper Int." },
  { id: "C1", desc: "Advanced" },
  { id: "C2", desc: "Proficient" },
];

export default function SelectLevelScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Seviye Seç</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          İngilizce öğrenme serüvenine başla
        </Text>
      </View>
      
      <View style={styles.levelGrid}>
        {levels.map((level) => (
          <TouchableOpacity
            key={level.id}
            style={[
              styles.card,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
            activeOpacity={0.7}
            onPress={() =>
              router.push({ pathname: "/select-topic", params: { level: level.id } })
            }
          >
            <View style={[styles.badge, { backgroundColor: theme.accent + "1A" }]}>
              <Text style={[styles.badgeText, { color: theme.accent }]}>
                {level.id}
              </Text>
            </View>
            <Text style={[styles.descText, { color: theme.text }]}>
              {level.desc}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "400",
    letterSpacing: 0.5,
    opacity: 0.8,
  },
  levelGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 20,
  },
  card: {
    width: "47%",
    aspectRatio: 1,
    borderRadius: 24,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 1,
  },
  descText: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.5,
  },
});
