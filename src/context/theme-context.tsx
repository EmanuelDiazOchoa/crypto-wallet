import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useColorScheme } from "react-native";

// ─── 6 colores de acento ──────────────────────────────────────────────────────

export type AccentKey = "blue" | "green" | "purple" | "orange" | "pink" | "red";

export const ACCENTS: Record<
  AccentKey,
  { label: string; color: string; bg: string }
> = {
  blue: { label: "Azul", color: "#185FA5", bg: "#E6F1FB" },
  green: { label: "Verde", color: "#1D9E75", bg: "#E1F5EE" },
  purple: { label: "Violeta", color: "#6B4EFF", bg: "#EEEBFF" },
  orange: { label: "Naranja", color: "#D97706", bg: "#FEF3C7" },
  pink: { label: "Rosa", color: "#DB2777", bg: "#FCE7F3" },
  red: { label: "Rojo", color: "#E24B4A", bg: "#FCEBEB" },
};

// ─── Modo claro/oscuro ────────────────────────────────────────────────────────

export type ColorMode = "light" | "dark" | "system";

// ─── Tema completo computado ──────────────────────────────────────────────────

export interface AppTheme {
  // Fondos
  background: string;
  backgroundElement: string;
  backgroundSelected: string;
  backgroundCard: string;
  // Texto
  text: string;
  textSecondary: string;
  textTertiary: string;
  // Acento — cambia con el color elegido
  accent: string;
  accentBg: string;
  accentKey: AccentKey;
  // Semánticos fijos
  success: string;
  successBg: string;
  danger: string;
  dangerBg: string;
  // Border
  border: string;
  // Modo
  isDark: boolean;
}

function buildTheme(mode: "light" | "dark", accentKey: AccentKey): AppTheme {
  const accent = ACCENTS[accentKey];
  const isDark = mode === "dark";

  return {
    background: isDark ? "#000000" : "#FFFFFF",
    backgroundElement: isDark ? "#1C1C1E" : "#F0F0F3",
    backgroundSelected: isDark ? "#2C2C2E" : "#E0E1E6",
    backgroundCard: isDark ? "#1C1C1E" : "#F8F8FA",
    text: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#ABABAB" : "#60646C",
    textTertiary: isDark ? "#666666" : "#A0A4AB",
    accent: accent.color,
    accentBg: isDark
      ? accent.color + "22" // 13% opacity en dark
      : accent.bg,
    accentKey,
    success: "#1D9E75",
    successBg: isDark ? "#1D9E7522" : "#E1F5EE",
    danger: "#E24B4A",
    dangerBg: isDark ? "#E24B4A22" : "#FCEBEB",
    border: isDark ? "#2C2C2E" : "#E5E5E5",
    isDark,
  };
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface ThemeContextValue {
  theme: AppTheme;
  accentKey: AccentKey;
  colorMode: ColorMode;
  setAccent: (key: AccentKey) => void;
  setColorMode: (mode: ColorMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_ACCENT = "wallet_accent";
const STORAGE_MODE = "wallet_color_mode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme() ?? "light";
  const [accentKey, setAccentKey] = useState<AccentKey>("blue");
  const [colorMode, setColorModeState] = useState<ColorMode>("system");

  // Cargar preferencias guardadas
  useEffect(() => {
    (async () => {
      const [savedAccent, savedMode] = await Promise.all([
        AsyncStorage.getItem(STORAGE_ACCENT),
        AsyncStorage.getItem(STORAGE_MODE),
      ]);
      if (savedAccent) setAccentKey(savedAccent as AccentKey);
      if (savedMode) setColorModeState(savedMode as ColorMode);
    })();
  }, []);

  const resolvedMode: "light" | "dark" =
    colorMode === "system" ? (systemScheme as "light" | "dark") : colorMode;

  const theme = buildTheme(resolvedMode, accentKey);

  const setAccent = useCallback(async (key: AccentKey) => {
    setAccentKey(key);
    await AsyncStorage.setItem(STORAGE_ACCENT, key);
  }, []);

  const setColorMode = useCallback(async (mode: ColorMode) => {
    setColorModeState(mode);
    await AsyncStorage.setItem(STORAGE_MODE, mode);
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme, accentKey, colorMode, setAccent, setColorMode }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme must be inside ThemeProvider");
  return ctx;
}

// Hook conveniente para solo el tema
export function useTheme(): AppTheme {
  return useAppTheme().theme;
}
