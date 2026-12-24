import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import KubaiIcon from '../../components/KubaiIcon';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventsContext';
import { listAllOrders } from '../../services/orders';
import { colors, formatRupiah } from '../../theme';

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { events } = useEvents();
  const [orders, setOrders] = useState([]);
  useFocusEffect(useCallback(() => { listAllOrders().then(setOrders); }, []));
  const paid = orders.filter((order) => order.status === 'paid');
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);
  return <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}>
    <View style={styles.top}><View><Text style={styles.kicker}>PANEL ADMIN · DEMO LOKAL</Text><Text style={styles.title}>Halo, {user.name}.</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View></View>
    <Text style={styles.subtitle}>Kelola event dan pantau transaksi dari perangkat ini.</Text>
    <View style={styles.metrics}>
      <View style={styles.metric}><Text style={styles.metricValue}>{events.length}</Text><Text style={styles.metricLabel}>Event aktif</Text></View>
      <View style={styles.metric}><Text style={styles.metricValue}>{orders.length}</Text><Text style={styles.metricLabel}>Pesanan</Text></View>
      <View style={styles.metricWide}><Text style={styles.metricLabel}>TOTAL PEMBAYARAN DEMO BERHASIL</Text><Text style={styles.revenue}>{formatRupiah(revenue)}</Text></View>
    </View>
    <Text style={styles.section}>Kelola aplikasi</Text>
    <TouchableOpacity style={styles.menu} onPress={() => router.push('/admin/events')}><View style={styles.menuIcon}><KubaiIcon name="calendar" size={24} /></View><View style={styles.menuBody}><Text style={styles.menuTitle}>Event</Text><Text style={styles.menuSubtitle}>Tambah, ubah, dan hapus event</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
    <TouchableOpacity style={styles.menu} onPress={() => router.push('/admin/orders')}><View style={styles.menuIcon}><KubaiIcon name="receipt" size={24} /></View><View style={styles.menuBody}><Text style={styles.menuTitle}>Pesanan</Text><Text style={styles.menuSubtitle}>Lihat transaksi dan ubah status demo</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
    <Text style={styles.note}>Data admin dan pelanggan disimpan lokal di perangkat ini. Panel ini untuk demo, bukan sistem admin produksi.</Text>
    <Button title="Keluar dari admin" variant="outline" onPress={logout} style={styles.logout} />
  </ScrollView>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg }, content: { paddingHorizontal: 22, paddingBottom: 40 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, kicker: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 }, title: { color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 8 }, avatar: { width: 44, height: 44, backgroundColor: colors.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: colors.text, fontSize: 21, fontWeight: '900' }, subtitle: { color: colors.muted, fontSize: 13, marginTop: 10, marginBottom: 26 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, metric: { flex: 1, minWidth: 120, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 18 }, metricValue: { color: colors.text, fontSize: 28, fontWeight: '900' }, metricLabel: { color: colors.muted, fontSize: 11, marginTop: 5 }, metricWide: { width: '100%', backgroundColor: '#32201B', borderRadius: 16, borderWidth: 1, borderColor: '#6E3B2C', padding: 18 }, revenue: { color: colors.primaryLight, fontSize: 24, fontWeight: '900', marginTop: 8 },
  section: { color: colors.text, fontSize: 19, fontWeight: '800', marginTop: 30, marginBottom: 14 }, menu: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 15, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border, gap: 12 }, menuIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#613027', alignItems: 'center', justifyContent: 'center' }, menuSymbol: { color: colors.text, fontSize: 23 }, menuBody: { flex: 1 }, menuTitle: { color: colors.text, fontWeight: '800', fontSize: 14 }, menuSubtitle: { color: colors.muted, fontSize: 11, marginTop: 4 }, chevron: { color: colors.accent, fontSize: 27 }, note: { color: colors.muted, fontSize: 11, lineHeight: 18, marginTop: 24 }, logout: { marginTop: 22 },
});
