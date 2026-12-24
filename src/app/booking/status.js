import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { getOrder } from '../../services/orders';
import { colors, formatRupiah } from '../../theme';

export default function StatusScreen() {
  const { orderId } = useLocalSearchParams();
  const { user } = useAuth();
  const booking = useBooking();
  const insets = useSafeAreaInsets();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getOrder(orderId, user.id).then(setOrder).finally(() => setLoading(false)); }, [orderId, user.id]);
  if (loading) return <View style={styles.center}><ActivityIndicator color={colors.primaryLight} /></View>;
  if (!order) return <View style={styles.center}><Text style={styles.title}>Order tidak ditemukan.</Text><Button title="Kembali ke beranda" onPress={() => router.replace('/')} /></View>;

  const paid = order.status === 'paid';
  const goHome = () => { booking.clear(); router.replace('/'); };
  return <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top + 38 }]}>
    <Stack.Screen options={{ headerShown: false }} />
    <View style={[styles.halo, paid ? styles.haloPaid : styles.haloFailed]}><Text style={styles.haloMark}>{paid ? '✓' : '×'}</Text></View>
    <Text style={styles.kicker}>PAYMENT DEMO · {paid ? 'SELESAI' : 'GAGAL'}</Text>
    <Text style={styles.title}>{paid ? 'Kamu siap untuk\nmalam besar itu.' : 'Pembayaran belum\nberhasil.'}</Text>
    <Text style={styles.subtitle}>{paid ? 'Tiket sudah tersedia di menu Tiket Saya. Sampai jumpa di event!' : 'Tiket belum diterbitkan. Kamu bisa kembali memilih metode dan mencoba lagi.'}</Text>
    <View style={styles.receipt}>
      <View style={styles.receiptTop}><Text style={styles.receiptHeading}>Detail transaksi</Text><StatusBadge status={order.status} /></View>
      <Row label="Nomor order" value={order.id} />
      <Row label="Event" value={order.eventTitle} />
      <Row label="Jumlah tiket" value={`${order.count} tiket`} />
      <Row label="Metode" value={order.paymentMethod || 'Demo'} />
      <View style={styles.rule} />
      <Row label="Total" value={formatRupiah(order.total)} strong />
    </View>
    {paid ? <Button title="Lihat tiket saya" onPress={() => { booking.clear(); router.replace('/tickets'); }} /> : <Button title="Coba pembayaran lagi" onPress={() => router.replace('/booking/payment')} />}
    <Button title="Kembali ke beranda" variant="outline" onPress={goHome} style={styles.secondary} />
    <Text style={styles.note}>Transaksi ini hanya simulasi. Tidak ada uang yang ditagihkan.</Text>
  </ScrollView>;
}
function Row({ label, value, strong }) { return <View style={styles.row}><Text style={[styles.label, strong && styles.strong]}>{label}</Text><Text style={[styles.value, strong && styles.total]} numberOfLines={2}>{value}</Text></View>; }
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg }, content: { paddingHorizontal: 24, paddingBottom: 40 }, center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20 },
  halo: { width: 88, height: 88, borderRadius: 44, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 22, borderWidth: 2 }, haloPaid: { backgroundColor: '#17362D', borderColor: colors.success }, haloFailed: { backgroundColor: '#44251F', borderColor: colors.danger }, haloMark: { color: colors.text, fontSize: 46, fontWeight: '700' },
  kicker: { color: colors.primaryLight, textAlign: 'center', fontSize: 10, fontWeight: '900', letterSpacing: 1.4 }, title: { color: colors.text, textAlign: 'center', fontSize: 28, lineHeight: 33, fontWeight: '800', marginTop: 10 }, subtitle: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 20, marginTop: 10, marginBottom: 26 },
  receipt: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 18, marginBottom: 24 }, receiptTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, receiptHeading: { color: colors.text, fontSize: 17, fontWeight: '800' }, row: { flexDirection: 'row', justifyContent: 'space-between', gap: 14, marginBottom: 14 }, label: { color: colors.muted, fontSize: 12 }, value: { color: colors.text, fontSize: 12, fontWeight: '600', textAlign: 'right', flex: 1 }, rule: { height: 1, backgroundColor: colors.border, marginBottom: 14 }, strong: { color: colors.text, fontWeight: '800' }, total: { color: colors.primaryLight, fontSize: 17, fontWeight: '900' }, secondary: { marginTop: 11 }, note: { color: colors.muted, textAlign: 'center', fontSize: 11, marginTop: 22 },
});
