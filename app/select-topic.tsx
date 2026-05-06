import { useLocalSearchParams, useRouter } from "expo-router";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { englishWords } from "../data/english";
import { useTheme } from "./context/ThemeContext";

// Konular için özel ikonlar (emojiler)
const getTopicIcon = (topic: string) => {
  if (topic === "Tümü") return "🌟";
  const icons: Record<string, string> = {
    "Günlük Yaşam": "☕",
    "Gıda": "🍽️",
    "Seyahat": "✈️",
    "Aile": "👨‍👩‍👧‍👦",
    "Sağlık": "🏥",
    "İş": "💼",
    "Teknoloji": "💻",
    "Doğa": "🌿",
    "Eğitim": "🎓",
    "Spor": "⚽",
  };
  return icons[topic] || "📚";
};

export default function SelectTopicScreen() {
  const { level } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();

  const rawTopics = Array.from(
    new Set(
      englishWords.filter((w) => w.level === level).map((w) => w.topic),
    )
  );
  
  const topics = ["Tümü", ...rawTopics];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={28} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={[styles.title, { color: theme.text }]}>
            {level} Seviyesi
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Çalışmak istediğin konuyu seç
          </Text>
        </View>
      </View>

      <FlatList
        data={topics}
        keyExtractor={(item) => item}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isAll = item === "Tümü";
          return (
            <TouchableOpacity
              style={[
                styles.topicCard,
                { backgroundColor: theme.card, borderColor: theme.border },
                isAll && { borderColor: theme.accent, backgroundColor: theme.accent + "0C" }
              ]}
              activeOpacity={0.7}
              onPress={() =>
                router.push({
                  pathname: "/study",
                  params: {
                    level,
                    topic: isAll ? "all" : item,
                  },
                })
              }
            >
              <View style={styles.topicLeft}>
                <View style={[styles.iconBox, { backgroundColor: isAll ? theme.accent + "1A" : theme.background }]}>
                  <Text style={styles.emoji}>{getTopicIcon(item)}</Text>
                </View>
                <Text style={[
                  styles.topicText, 
                  { color: isAll ? theme.accent : theme.text },
                  isAll && { fontWeight: "800" }
                ]}>
                  {isAll ? "Tüm Konular" : item}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={isAll ? theme.accent : theme.textSecondary} />
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 24,
  },
  backBtn: {
    marginRight: 16,
    padding: 4,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "400",
    opacity: 0.8,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 12,
  },
  topicCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  topicLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  emoji: {
    fontSize: 24,
  },
  topicText: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
});
