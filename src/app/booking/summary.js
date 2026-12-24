import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { colors, formatRupiah } from '../../theme';

export default function BookingSummaryScreen() {
  const { event, qty } = useBooking();
  const { user } = useAuth();
  if (!event) return <View style={styles.container}><Text style={styles.title}>Pilih tiket terlebih dahulu.</Text><Button title="Lihat event" onPress={() => router.replace('/')} /></View>;
  const items = event.tiers.filter((tier) => qty[tier.id] > 0);
  const count = items.reduce((sum, tier) => sum + qty[tier.id], 0);
  const subtotal = items.reduce((sum, tier) => sum + tier.price * qty[tier.id], 0);
  const fee = count * 5000;
  return <View style={styles.container}>
    <Text style={styles.title}>Ringkasan Pemesanan</Text>
    <Text style={styles.event}>{event.title}</Text>
    {items.map((tier) => <View key={tier.id} style={styles.row}><Text style={styles.text}>{tier.name} × {qty[tier.id]}</Text><Text style={styles.text}>{formatRupiah(tier.price * qty[tier.id])}</Text></View>)}
    <View style={styles.row}><Text style={styles.text}>Biaya layanan</Text><Text style={styles.text}>{formatRupiah(fee)}</Text></View>
    <View style={styles.row}><Text style={styles.total}>Total</Text><Text style={styles.total}>{formatRupiah(subtotal + fee)}</Text></View>
    <Text style={styles.buyer}>Pemesan: {user.name} · {user.phone || user.email}</Text>
    <Button title="Lanjut ke pembayaran" disabled={!count} onPress={() => router.push('/booking/payment')} />
  </View>;
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 20, backgroundColor: colors.bg }, title: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: 20 }, event: { color: colors.accent, fontSize: 17, marginBottom: 20 }, row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }, text: { color: colors.text }, total: { color: colors.text, fontSize: 18, fontWeight: '800' }, buyer: { color: colors.accent, marginVertical: 24 } });
