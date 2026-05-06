import { useTheme } from "@/app/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.accent,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size ?? 24} />
          ),
        }}
      />
      <Tabs.Screen
        name="select-level"
        options={{
          title: "Seviye",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart" color={color} size={size ?? 24} />
          ),
        }}
      />
    </Tabs>
  );
}
