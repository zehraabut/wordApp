import { useLocalSearchParams, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState, useEffect } from "react";
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { englishWords } from "../data/english";
import { useTheme } from "./context/ThemeContext";

interface Word {
  word: string;
  meaning: string;
  example: string;
  exampleTr?: string;
  level: string;
  topic: string;
  phonetic?: string;
  wordType?: string;
}

export default function StudyScreen() {
  const { level, topic } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();

  const words = (englishWords as Word[]).filter((w) => {
    if (topic === "all") return w.level === level;
    return w.level === level && w.topic === topic;
  });

  const [wordsList, setWordsList] = useState(words);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [expandedExample, setExpandedExample] = useState(false);
  const [expandedTranslation, setExpandedTranslation] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [finished, setFinished] = useState(false);

  // Yeni state'ler
  const [inputValue, setInputValue] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  // Çeviri özelliği için yeni state'ler
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordTranslation, setWordTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const flipAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  const current = wordsList[index];

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ["0deg", "180deg"],
  });

  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ["180deg", "360deg"],
  });

  const handleFlip = () => {
    const toValue = flipped ? 0 : 180;
    Animated.timing(flipAnim, {
      toValue,
      duration: 400,
      useNativeDriver: true,
    }).start();
    setFlipped(!flipped);
  };

  const handleKnew = () => {
    setReviewed(reviewed + 1);
    moveToNext();
  };

  const handleRepeat = () => {
    setWordsList([
      ...wordsList.slice(0, index + 1),
      current,
      ...wordsList.slice(index + 1),
    ]);
    moveToNext();
  };

  const moveToNext = () => {
    setFlipped(false);
    flipAnim.setValue(0);
    setExpandedExample(false);
    setExpandedTranslation(false);
    setInputValue("");
    setShowSuccess(false);
    setShowError(false);
    successAnim.setValue(0);
    
    if (index + 1 >= wordsList.length) {
      setFinished(true);
    } else {
      setIndex(index + 1);
    }
  };

  const getWordType = (wordTypeStr: string): string => {
    if (!wordTypeStr) return "";
    return wordTypeStr.toLowerCase();
  };

  // Doğrulama Mantığı
  const handleCheck = () => {
    if (!current || !inputValue.trim()) return;

    // Hedef anlamları ayır (örn: "kabul etmek, onaylamak")
    const validMeanings = current.meaning
      .toLowerCase()
      .split(/[,/]/)
      .map((m) => m.trim());
    
    const cleanInput = inputValue.toLowerCase().trim();

    if (validMeanings.includes(cleanInput)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowError(false);
      setShowSuccess(true);
      
      // Başarı animasyonunu oynat
      Animated.spring(successAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }).start();

      // Kartı otomatik çevir
      if (!flipped) {
        handleFlip();
      }
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setShowError(true);
    }
  };

  // Kelime Çeviri Fonksiyonu
  const translateWord = async (word: string, event: any) => {
    const cleanWord = word.replace(/[.,!?;:()]/g, "").trim();
    if (!cleanWord || isTranslating) return;

    setSelectedWord(cleanWord);
    setIsTranslating(true);
    setWordTranslation(null);

    // Kelimeyi seslendir
    Speech.speak(cleanWord, { 
      language: "en-US",
      pitch: 1.0,
      rate: 1.0
    });

    try {
      const response = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t&q=${encodeURIComponent(cleanWord)}`
      );
      const data = await response.json();
      if (data && data[0] && data[0][0] && data[0][0][0]) {
        setWordTranslation(data[0][0][0]);
      } else {
        setWordTranslation("Çeviri bulunamadı");
      }
    } catch (error) {
      console.error("Translation error:", error);
      setWordTranslation("Hata oluştu");
    } finally {
      setIsTranslating(false);
    }
  };

  if (finished) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.summaryBox, { borderColor: theme.accent }]}>
          <Ionicons name="trophy" size={64} color={theme.accent} style={{ marginBottom: 16 }} />
          <Text style={[styles.summaryTitle, { color: theme.accent }]}>
            Tebrikler!
          </Text>
          <Text style={[styles.summaryText, { color: theme.text }]}>
            {reviewed} kelimeyi bildin
          </Text>
          <Text style={[styles.summaryText, { color: theme.textSecondary }]}>
            Toplam: {words.length}
          </Text>
          <TouchableOpacity 
            style={[styles.backHomeBtn, { backgroundColor: theme.accent }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backHomeBtnText}>Geri Dön</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!current) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.title, { color: theme.text }]}>
          Kelime bulunamadı.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="close" size={28} color={theme.text} />
          </TouchableOpacity>
          <View style={styles.progressBarBg}>
            <View 
              style={[
                styles.progressBarFill, 
                { backgroundColor: theme.accent, width: `${((index) / wordsList.length) * 100}%` }
              ]} 
            />
          </View>
          <Text style={[styles.progressText, { color: theme.text }]}>
            {index + 1}/{wordsList.length}
          </Text>
        </View>

        {/* KART CONTAINER */}
        <View style={styles.cardContainer}>
          {/* ÖN YÜZ */}
          <Animated.View
            style={[
              styles.card,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                transform: [{ rotateY: frontInterpolate }],
              },
            ]}
          >
            {/* Kartın arka planına tıklama (Çevirme) */}
            <TouchableOpacity
              style={StyleSheet.absoluteFillObject}
              activeOpacity={0.9}
              onPress={handleFlip}
            />

            {/* Metin İçeriği - pointerEvents="none" ile dokunmaları arka plana geçir */}
            <View style={styles.cardInner} pointerEvents="none">
              <Text style={[styles.cardWord, { color: theme.text }]}> 
                {current.word}
              </Text>
              {current.phonetic ? (
                <Text style={[styles.cardPhonetic, { color: theme.textSecondary }]}> 
                  {current.phonetic}
                </Text>
              ) : null}
              {current.wordType ? (
                <View style={[styles.wordTypeBadge, { backgroundColor: theme.accent + "20" }]}>
                  <Text style={[styles.cardPOS, { color: theme.accent }]}> 
                    {getWordType(current.wordType)}
                  </Text>
                </View>
              ) : null}
              <Text style={[styles.tapHint, { color: theme.textSecondary }]}> 
                Çevirmek için dokun
              </Text>
            </View>

            {/* Ses butonu buradan kaldırıldı, kart dışına taşındı */}
          </Animated.View>

          {/* ARKA YÜZ */}
          <Animated.View
            style={[
              styles.card,
              styles.cardAbsolute,
              {
                backgroundColor: theme.accent, // Arka yüz vurgulu
                borderColor: theme.accent,
                transform: [{ rotateY: backInterpolate }],
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={handleFlip}
              style={styles.cardInner}
            >
              <Text style={[styles.cardMeaning, { color: "#ffffff" }]}>
                {current.meaning}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* SES İKONU - Kart dokunma alanından tamamen bağımsız ama birlikte döner */}
          <Animated.View 
            style={{
              position: "absolute",
              top: 15,
              right: 15,
              zIndex: 1000,
              elevation: 20,
              transform: [{ rotateY: frontInterpolate }],
              backfaceVisibility: "hidden",
            }}
          >
            <TouchableOpacity 
              style={{ padding: 12 }}
              activeOpacity={0.7}
              onPress={() => {
                if (!flipped && current && current.word) {
                  Speech.speak(current.word, { 
                    language: "en-US",
                    pitch: 1.0,
                    rate: 1.0
                  });
                }
              }}
            >
              <Ionicons name="volume-medium" size={36} color={theme.accent} />
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* ÇEVİRİ INPUT */}
        {!flipped && !showSuccess && (
          <View style={styles.inputWrapper}>
            <View style={[
              styles.inputRow, 
              { backgroundColor: theme.card, borderColor: showError ? "#ef4444" : theme.border }
            ]}>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Türkçe anlamını yazın..."
                placeholderTextColor={theme.textSecondary}
                value={inputValue}
                onChangeText={(t) => { setInputValue(t); setShowError(false); }}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={20}
                onSubmitEditing={handleCheck}
              />
              <TouchableOpacity onPress={handleCheck} style={[styles.submitBtn, { backgroundColor: theme.accent }]}>
                <Ionicons name="checkmark" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            {showError && (
              <Text style={styles.errorText}>Yanlış, lütfen tekrar deneyin.</Text>
            )}
          </View>
        )}

        {/* BAŞARI POPUP */}
        {showSuccess && (
          <Animated.View 
            style={[
              styles.successPopup, 
              { 
                backgroundColor: "#4ade8020", 
                borderColor: "#4ade80",
                transform: [{ scale: successAnim }]
              }
            ]}
          >
            <Ionicons name="checkmark-circle" size={28} color="#22c55e" style={{ marginRight: 8 }} />
            <Text style={[styles.successText, { color: "#166534" }]}>Tebrikler! Doğru bildin</Text>
          </Animated.View>
        )}

        {/* ÖRNEK CÜMLE */}
        <View style={styles.accordionSection}>
          <TouchableOpacity
            onPress={() => setExpandedExample(!expandedExample)}
            style={[
              styles.accordionHeader,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={styles.accordionLeft}>
              <Ionicons name="chatbubble-outline" size={20} color={theme.accent} style={{ marginRight: 12 }} />
              <Text style={[styles.accordionTitle, { color: theme.text }]}>Örnek Cümle</Text>
            </View>
            <Ionicons name={expandedExample ? "chevron-up" : "chevron-down"} size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          {expandedExample && (
            <View
              style={[
                styles.accordionContent,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <View style={styles.exampleContainer}>
                {(current.example || "Örnek cümle henüz eklenmedi.")
                  .split(" ")
                  .map((word, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={(e) => translateWord(word, e)}
                      style={styles.wordTouchable}
                    >
                      <Text style={[styles.exampleText, { color: theme.text }]}>
                        {word}{" "}
                      </Text>
                    </TouchableOpacity>
                  ))}
              </View>
              
              {selectedWord && (
                <View style={[styles.translationTooltip, { backgroundColor: theme.accent }]}>
                  <View style={styles.tooltipHeader}>
                    <Text style={styles.tooltipWord}>{selectedWord}</Text>
                    <TouchableOpacity onPress={() => setSelectedWord(null)}>
                      <Ionicons name="close-circle" size={18} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.tooltipResult}>
                    {isTranslating ? "Çevriliyor..." : wordTranslation}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* TÜRKÇE ÇEVİRİ */}
        <View style={styles.accordionSection}>
          <TouchableOpacity
            onPress={() => setExpandedTranslation(!expandedTranslation)}
            style={[
              styles.accordionHeader,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={styles.accordionLeft}>
              <Ionicons name="language-outline" size={20} color={theme.accent} style={{ marginRight: 12 }} />
              <Text style={[styles.accordionTitle, { color: theme.text }]}>Türkçe Çeviri</Text>
            </View>
            <Ionicons name={expandedTranslation ? "chevron-up" : "chevron-down"} size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          {expandedTranslation && (
            <View
              style={[
                styles.accordionContent,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.translationText, { color: theme.text }]}> 
                {current.exampleTr
                  ? current.exampleTr
                  : "Türkçe çeviri henüz eklenmedi."}
              </Text>
            </View>
          )}
        </View>

        {/* BUTONLAR */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            onPress={handleRepeat}
            style={[styles.btn, styles.repeatBtn]}
          >
            <Ionicons name="refresh" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.btnText}>Tekrar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleKnew}
            style={[styles.btn, styles.knewBtn]}
          >
            <Ionicons name="checkmark" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.btnText}>Bildim</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 20,
  },
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 24,
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    marginRight: 16,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "700",
  },
  cardContainer: {
    width: width - 40,
    height: 280,
    marginBottom: 24,
  },
  card: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backfaceVisibility: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  cardAbsolute: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  cardInner: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  volumeIcon: {
    position: "absolute",
    top: 15,
    right: 15,
    padding: 12,
    zIndex: 999,
    elevation: 10,
  },
  cardWord: {
    fontSize: 42,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  cardMeaning: {
    fontSize: 40,
    fontWeight: "800",
    textAlign: "center",
  },
  cardPhonetic: {
    fontSize: 16,
    fontStyle: "italic",
    marginBottom: 12,
  },
  wordTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 16,
  },
  cardPOS: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  tapHint: {
    fontSize: 13,
    marginTop: 20,
    opacity: 0.6,
  },
  inputWrapper: {
    width: "100%",
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 56,
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: 20,
    paddingRight: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    fontWeight: "500",
  },
  submitBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
    marginLeft: 8,
  },
  successPopup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  successText: {
    fontSize: 18,
    fontWeight: "700",
  },
  accordionSection: {
    width: "100%",
    marginBottom: 12,
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  accordionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  accordionContent: {
    padding: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderWidth: 1,
    borderTopWidth: 0,
    marginTop: -8, // Makes it look attached
    paddingTop: 24,
  },
  exampleContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  wordTouchable: {
    paddingVertical: 2,
  },
  exampleText: {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 28,
  },
  translationTooltip: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tooltipHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  tooltipWord: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    opacity: 0.8,
  },
  tooltipResult: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  translationText: {
    fontSize: 15,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 16,
    width: "100%",
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  repeatBtn: {
    backgroundColor: "#ef4444",
  },
  knewBtn: {
    backgroundColor: "#22c55e",
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  summaryBox: {
    backgroundColor: "rgba(212, 165, 116, 0.05)",
    borderRadius: 24,
    borderWidth: 1,
    padding: 40,
    alignItems: "center",
    marginTop: 80,
    width: width - 40,
  },
  summaryTitle: {
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 16,
  },
  summaryText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  backHomeBtn: {
    marginTop: 32,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 100,
  },
  backHomeBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  }
});
