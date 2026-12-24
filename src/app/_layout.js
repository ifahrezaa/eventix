import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { BookingProvider } from '../context/BookingContext';
import { EventsProvider, useEvents } from '../context/EventsContext';

function RootStack() {
  const { user, loading } = useAuth();
  const { loading: eventsLoading } = useEvents();
  if (loading || eventsLoading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={user?.role === 'customer'} redirectTo="(auth)">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="event/[id]" />
        <Stack.Screen name="booking" />
        <Stack.Screen name="ticket/[id]" />
        <Stack.Screen name="history" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'admin'} redirectTo="(auth)">
        <Stack.Screen name="admin" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'staff'} redirectTo="(auth)">
        <Stack.Screen name="staff" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <EventsProvider><BookingProvider><RootStack /></BookingProvider></EventsProvider>
    </AuthProvider>
  );
}
