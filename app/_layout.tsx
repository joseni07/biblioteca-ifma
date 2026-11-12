import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { PRIMARY } from "@/constants/cores";

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: PRIMARY },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: { fontWeight: "800" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false, title: "Início" }} />
        <Stack.Screen name="livro/[id]" options={{ title: "Detalhes do livro" }} />
        <Stack.Screen name="livro/form" options={{ title: "Livro" }} />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
