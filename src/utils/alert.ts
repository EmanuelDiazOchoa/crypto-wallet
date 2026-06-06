import { Alert, Platform } from "react-native";

type Button = {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
};

export function showAlert(title: string, message: string, buttons: Button[]) {
  if (Platform.OS === "web") {
    const confirmBtn = buttons.find((b) => b.style !== "cancel");
    const cancelBtn = buttons.find((b) => b.style === "cancel");
    const confirmed = window.confirm(`${title}\n\n${message}`);
    if (confirmed) {
      confirmBtn?.onPress?.();
    } else {
      cancelBtn?.onPress?.();
    }
    return;
  }
  Alert.alert(title, message, buttons);
}
