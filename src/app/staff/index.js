import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventsContext';
import { listAllOrders } from '../../services/orders';
import { colors } from '../../theme';

export default function StaffDashboard() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { events } = useEvents();
  const [orders, setOrders] = useState([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    listAllOrders().then((next) => { if (active) setOrders(next); }).catch(() => { if (active) setOrders([]); });
    return () => { active = false; };
  }, []));
  const paid = orders.filter((order) => order.status === 'paid');
  const totalTickets = paid.reduce((sum, order) => sum + order.count, 0);
  const totalScanned = paid.reduce((sum, order) => sum + (order.checkIns?.length || 0), 0);
  const venueEvents = events.filter((event) => event.tag !== 'Online');

  return <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}>
    <Text style={styles.kicker}>PINTU MASUK · PETUGAS</Text>
    <Text style={styles.title}>Halo, {user.name}.</Text>
    <Text style={styles.subtitle}>Pilih event untuk memeriksa tiket pengunjung.</Text>
    <View style={styles.metrics}>
      <View style={styles.metric}><Text style={styles.metricValue}>{totalTickets}</Text><Text style={styles.metricLabel}>Tiket terjual</Text></View>
      <View style={styles.metric}><Text style={[styles.metricValue, { color: colors.success }]}>{totalScanned}</Text><Text style={styles.metricLabel}>Sudah check-in</Text></View>
    </View>
    <Text style={styles.section}>Event di lokasi</Text>
    {venueEvents.map((event) => {
      const eventOrders = paid.filter((order) => String(order.eventId) === String(event.id));
      const sold = eventOrders.reduce((sum, order) => sum + order.count, 0);
      const checked = eventOrders.reduce((sum, order) => sum + (order.checkIns?.length || 0), 0);
      return <TouchableOpacity key={event.id} style={styles.event} onPress={() => router.push({ pathname: '/staff/scan', params: { eventId: event.id } })} accessibilityRole="button" accessibilityLabel={`Pindai tiket ${event.title}`}>
        <Image source={{ uri: event.image }} style={styles.image} />
        <View style={styles.eventBody}><Text style={styles.eventTitle} numberOfLines={2}>{event.title}</Text><Text style={styles.eventMeta}>{event.date} · {event.location}</Text><Text style={styles.eventCount}>{checked} / {sold} tiket masuk</Text></View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>;
    })}
    {venueEvents.length === 0 && <Text style={styles.empty}>Belum ada event di lokasi.</Text>}
    <Text style={styles.note}>Mode demo lokal: petugas hanya dapat memverifikasi tiket yang dibeli di perangkat ini. Operasional di beberapa perangkat memerlukan server bersama.</Text>
    <Button title="Keluar dari akun petugas" variant="outline" onPress={logout} style={styles.logout} />
  </ScrollView>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg }, content: { paddingHorizontal: 22, paddingBottom: 40 }, kicker: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', letterSpacing: 1.3 }, title: { color: colors.text, fontSize: 27, fontWeight: '800', marginTop: 8 }, subtitle: { color: colors.muted, fontSize: 13, marginTop: 8, marginBottom: 24 },
  metrics: { flexDirection: 'row', gap: 10 }, metric: { flex: 1, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 18 }, metricValue: { color: colors.text, fontSize: 28, fontWeight: '900' }, metricLabel: { color: colors.muted, fontSize: 11, marginTop: 4 },
  section: { color: colors.text, fontSize: 19, fontWeight: '800', marginTop: 28, marginBottom: 14 }, event: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 10, marginBottom: 10, gap: 12 }, image: { width: 66, height: 66, borderRadius: 10, backgroundColor: colors.border }, eventBody: { flex: 1 }, eventTitle: { color: colors.text, fontSize: 14, fontWeight: '800' }, eventMeta: { color: colors.muted, fontSize: 10, marginTop: 5 }, eventCount: { color: colors.success, fontSize: 11, fontWeight: '700', marginTop: 6 }, chevron: { color: colors.accent, fontSize: 27 }, empty: { color: colors.muted, marginBottom: 15 }, note: { color: colors.muted, fontSize: 11, lineHeight: 18, marginTop: 20 }, logout: { marginTop: 22 },
});
