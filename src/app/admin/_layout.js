import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '../../theme';

export default function AdminLayout() {
  return <Stack screenOptions={{ headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text, headerShadowVisible: false, contentStyle: { backgroundColor: colors.bg } }}>
    <Stack.Screen name="index" options={{ title: 'Admin GigTix', headerShown: false }} />
    <Stack.Screen name="events" options={{ title: 'Kelola Event' }} />
    <Stack.Screen name="event/[id]" options={{ title: 'Form Event' }} />
    <Stack.Screen name="orders" options={{ title: 'Pesanan' }} />
  </Stack>;
}
