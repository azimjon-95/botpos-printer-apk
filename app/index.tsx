// app/index.tsx — Smart redirect
import { Redirect } from "expo-router";
import { useSettings } from "../src/store";
import PinScreen from "../src/screens/PinScreen";

export default function Index() {
  const { settings } = useSettings();

  // Pincode kiritilmagan → PIN ekrani
  if (!settings?.pinSaved) return <PinScreen />;

  // Printer tanlanmagan → Printer ekrani
  if (!settings.printerMac) return <Redirect href="/printer" />;

  // Hammasi bor → Bosh sahifa
  return <Redirect href="/(tabs)" />;
}
