import "../polyfills";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { NetworkProvider } from "@/context/network-context";
import { ThemeProvider, useAppTheme } from "@/context/theme-context";
import { store } from "@/store";
import { useAppSelector } from "@/store/hooks";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import React from "react";
import { Provider } from "react-redux";

function InnerLayout() {
  const { theme } = useAppTheme();
  const address = useAppSelector((s) => s.wallet.address);

  const navTheme = theme.isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.background,
          card: theme.backgroundElement,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.background,
          card: theme.backgroundElement,
        },
      };

  return (
    <NavThemeProvider value={navTheme}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />

        <Stack.Screen name="welcome" options={{ headerShown: false }} />

        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        <Stack.Screen name="send" />
        <Stack.Screen name="receive" />
        <Stack.Screen name="import-wallet" />
        <Stack.Screen name="token/[symbol]" />
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <NetworkProvider>
          <InnerLayout />
        </NetworkProvider>
      </ThemeProvider>
    </Provider>
  );
}
