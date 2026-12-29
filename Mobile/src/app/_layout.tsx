import { DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Loading } from "@/components/ui";
import { AuthProvider, useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";
import { useUsageTracking } from "@/lib/usage";

void SplashScreen.preventAutoHideAsync();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.brand600, background: colors.bg, card: colors.card, border: colors.border, text: colors.text },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <AuthProvider>
        <StatusBar style="dark" />
        <Navigator />
      </AuthProvider>
    </ThemeProvider>
  );
}

function Navigator() {
  const { state, retry } = useAuth();
  const loading = state.status === "loading";
  useUsageTracking();

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  if (state.status === "offline") return <Loading error={state.message} retry={retry} />;

  const signedIn = state.status === "signedIn";
  return (
    // Solid header: iOS 26 otherwise draws a see-through one over the top of each screen.
    <Stack screenOptions={{ headerBackButtonDisplayMode: "minimal", headerTransparent: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="wish/[id]/index" options={{ title: "Wish" }} />
        <Stack.Screen name="wish/[id]/edit" options={{ title: "Edit wish" }} />
        <Stack.Screen name="user/[username]/index" options={{ title: "Profile" }} />
        <Stack.Screen name="user/[username]/connections" options={{ title: "Connections" }} />
        <Stack.Screen name="edit-profile" options={{ title: "Edit profile" }} />
        <Stack.Screen name="settings/index" options={{ title: "Settings" }} />
        <Stack.Screen name="settings/activity" options={{ title: "Your activity" }} />
        <Stack.Screen name="settings/notifications" options={{ title: "Notifications" }} />
        <Stack.Screen name="settings/time" options={{ title: "Time management" }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="forgot-password" options={{ title: "Forgot password" }} />
      </Stack.Protected>
    </Stack>
  );
}
