import { useTheme } from "@/context/theme-context";
import { View, type ViewProps } from "react-native";

export type ThemedViewProps = ViewProps & {
  type?:
    | "background"
    | "backgroundElement"
    | "backgroundSelected"
    | "backgroundCard";
};

export function ThemedView({ style, type, ...otherProps }: ThemedViewProps) {
  const theme = useTheme();
  const bg = type ? theme[type] : theme.background;
  return <View style={[{ backgroundColor: bg }, style]} {...otherProps} />;
}
