import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '../../theme';

export default function BookingLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="tickets" options={{ headerShown: false }} />
      <Stack.Screen name="summary" options={{ title: 'Ringkasan Order' }} />
      <Stack.Screen name="payment" options={{ title: 'Pembayaran', gestureEnabled: false }} />
      <Stack.Screen name="status" options={{ title: 'Status Pembayaran', headerBackVisible: false, gestureEnabled: false }} />
    </Stack>
  );
}
