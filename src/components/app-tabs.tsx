import { useAppTheme } from "@/context/theme-context";
import { useAppSelector } from "@/store/hooks";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import React from "react";

export default function AppTabs() {
  const { theme } = useAppTheme();
  const address = useAppSelector((s) => s.wallet.address);

  // if (!address) {
  //   return null;
  // }

  return (
    <NativeTabs
      backgroundColor={theme.background}
      indicatorColor={theme.accent}
      labelStyle={{ selected: { color: theme.accent } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Wallet</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/home.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Label>Historial</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/history.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/settings.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
