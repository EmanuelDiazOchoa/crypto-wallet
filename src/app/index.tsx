import { useAppSelector } from "@/store/hooks";
import { Redirect } from "expo-router";

export default function Index() {
  const address = useAppSelector((s) => s.wallet.address);

  if (address) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/welcome" />;
}
