import React, { createContext, useContext, useState } from "react";

export const lightTheme = {
  background: "#faf8f3",
  card: "#f5f0e8",
  text: "#2c2c2c",
  textSecondary: "#666666",
  accent: "#d4a574",
  border: "#e0ddd5",
};

export const darkTheme = {
  background: "#1a1a1a",
  card: "#2a2a2a",
  text: "#e8e8e8",
  textSecondary: "#b0b0b0",
  accent: "#d4a574",
  border: "#3a3a3a",
};

type Theme = typeof lightTheme;

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isDark, setIsDark] = useState(true);

  const theme = isDark ? darkTheme : lightTheme;

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
