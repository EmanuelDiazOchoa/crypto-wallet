import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavThemeProvider,
} from "@react-navigation/native";
import React from "react";
import { Provider } from "react-redux";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import AppTabs from "@/components/app-tabs";
import { NetworkProvider } from "@/context/network-context";
import { ThemeProvider, useAppTheme } from "@/context/theme-context";
import { store } from "@/store";
import "../polyfills";

// Inner layout: tiene acceso al ThemeContext
function InnerLayout() {
  const { theme } = useAppTheme();
  // Sync con React Navigation para que headers/modals también respeten el modo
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
      <AppTabs />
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
