import '../global.css';

import { Stack } from 'expo-router';

/** Minimal root navigator replaced in FND-02 and FND-04. */
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
