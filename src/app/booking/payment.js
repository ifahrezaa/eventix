import React, { useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import KubaiIcon from '../../components/KubaiIcon';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { buildOrder, saveOrder } from '../../services/orders';
import { createPayment } from '../../services/payment';
import { colors, formatRupiah } from '../../theme';

const METHODS = [
  { id: 'ewallet', icon: 'wallet', title: 'E-Wallet', subtitle: 'Simulasi dompet digital' },
  { id: 'bank', icon: 'banknote', title: 'Virtual Account', subtitle: 'Simulasi transfer bank' },
  { id: 'card', icon: 'credit-card', title: 'Kartu Debit / Kredit', subtitle: 'Simulasi pembayaran kartu' },
];

export default function BookingPaymentScreen() {
  const { user } = useAuth();
  const { event, qty } = useBooking();
  const insets = useSafeAreaInsets();
  const [method, setMethod] = useState('ewallet');
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  if (!event) return <View style={styles.container}><Text style={styles.title}>Pilih tiket terlebih dahulu.</Text><Button title="Lihat event" onPress={() => router.replace('/')} /></View>;
  const buyer = { name: user.name, phone: user.phone || '', email: user.email };

  const items = event.tiers.filter((tier) => qty[tier.id] > 0).map((tier) => ({ tierId: tier.id, name: tier.name, price: tier.price, qty: qty[tier.id] }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const fee = count * 5000;
  const total = subtotal + fee;
  const selectedMethod = METHODS.find((item) => item.id === method);

  const complete = async (status) => {
    if (!count || loading) return;
    setLoading(true);
    setError('');
    try {
      const order = buildOrder({ userId: user.id, event, items, buyer });
      await createPayment(order);
      await saveOrder({ ...order, status, paymentMethod: selectedMethod.title });
      setConfirming(false);
      router.replace({ pathname: '/booking/status', params: { orderId: order.id } });
    } catch (cause) {
      setError(cause.message || 'Transaksi demo tidak dapat disimpan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return <View style={styles.container}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.step}>LANGKAH 03 / 03</Text>
      <Text style={styles.title}>Selesaikan{'\n'}<Text style={styles.accent}>pemesananmu.</Text></Text>
      <Text style={styles.subtitle}>Pilih metode pembayaran untuk melihat simulasi checkout.</Text>

      <View style={styles.demoBanner}><KubaiIcon name="sparkle" size={22} /><View style={styles.demoCopy}><Text style={styles.demoTitle}>MODE DEMO</Text><Text style={styles.demoText}>Tidak ada uang yang ditagihkan atau data kartu yang diminta.</Text></View></View>

      <Text style={styles.sectionTitle}>Tiketmu</Text>
      <View style={styles.eventCard}>
        <Image source={{ uri: event.image }} style={styles.eventImage} />
        <View style={styles.eventInfo}><Text style={styles.eventTag}>{event.tag.toUpperCase()} · {event.date}</Text><Text style={styles.eventName} numberOfLines={2}>{event.title}</Text><Text style={styles.eventMeta}>{count} tiket · {event.location}</Text></View>
      </View>

      <Text style={styles.sectionTitle}>Metode pembayaran</Text>
      {METHODS.map((item) => <TouchableOpacity key={item.id} style={[styles.method, method === item.id && styles.methodSelected]} onPress={() => setMethod(item.id)} accessibilityRole="radio" accessibilityState={{ checked: method === item.id }} activeOpacity={0.85}>
        <View style={[styles.methodIcon, method === item.id && styles.methodIconSelected]}><KubaiIcon name={item.icon} size={24} muted={method !== item.id} /></View>
        <View style={styles.methodInfo}><Text style={styles.methodTitle}>{item.title}</Text><Text style={styles.methodSubtitle}>{item.subtitle}</Text></View>
        <View style={[styles.radio, method === item.id && styles.radioSelected]}>{method === item.id && <View style={styles.radioCenter} />}</View>
      </TouchableOpacity>)}

      <Text style={styles.sectionTitle}>Rincian pembayaran</Text>
      <View style={styles.breakdown}>
        {items.map((item) => <View key={item.tierId} style={styles.breakdownRow}><Text style={styles.breakdownLabel}>{item.name} × {item.qty}</Text><Text style={styles.breakdownValue}>{formatRupiah(item.price * item.qty)}</Text></View>)}
        <View style={styles.breakdownRow}><Text style={styles.breakdownLabel}>Biaya layanan</Text><Text style={styles.breakdownValue}>{formatRupiah(fee)}</Text></View>
        <View style={styles.divider} />
        <View style={styles.breakdownRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{formatRupiah(total)}</Text></View>
      </View>
      <Text style={styles.buyer}>Pemesan: {buyer.name} · {buyer.phone || buyer.email}</Text>
    </ScrollView>

    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View><Text style={styles.footerLabel}>TOTAL BAYAR</Text><Text style={styles.footerTotal}>{formatRupiah(total)}</Text></View>
      <TouchableOpacity style={styles.payButton} onPress={() => setConfirming(true)} disabled={!count}><Text style={styles.payText}>Lanjutkan</Text><Text style={styles.payArrow}>→</Text></TouchableOpacity>
    </View>

    <Modal visible={confirming} transparent animationType="fade" onRequestClose={() => setConfirming(false)}>
      <View style={styles.modalOverlay}><View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <View style={styles.sheetHandle} />
        <Text style={styles.sheetKicker}>CHECKOUT DEMO</Text>
        <Text style={styles.sheetTitle}>Konfirmasi pembayaran</Text>
        <Text style={styles.sheetText}>Metode: {selectedMethod.title}</Text>
        <Text style={styles.sheetAmount}>{formatRupiah(total)}</Text>
        <Text style={styles.sheetNote}>Pilih hasil simulasi di bawah. Tidak ada pembayaran nyata.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Simulasikan berhasil" loading={loading} onPress={() => complete('paid')} />
        <Button title="Simulasikan gagal" variant="outline" disabled={loading} onPress={() => complete('failed')} style={styles.sheetGap} />
        <TouchableOpacity disabled={loading} onPress={() => setConfirming(false)} style={styles.cancel}><Text style={styles.cancelText}>Kembali memilih metode</Text></TouchableOpacity>
      </View></View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg }, content: { paddingHorizontal: 22, paddingTop: 26, paddingBottom: 34 },
  step: { color: colors.primaryLight, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 }, title: { color: colors.text, fontSize: 34, lineHeight: 38, fontWeight: '800', marginTop: 10 }, accent: { color: colors.primary, fontStyle: 'italic', fontWeight: '400' }, subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 11 },
  demoBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#302019', borderWidth: 1, borderColor: '#75402C', borderRadius: 14, padding: 13, marginTop: 24 }, demoIcon: { color: colors.primaryLight, fontSize: 24 }, demoCopy: { flex: 1 }, demoTitle: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', letterSpacing: 1 }, demoText: { color: '#E2C4B8', fontSize: 11, lineHeight: 16, marginTop: 3 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 28, marginBottom: 12 },
  eventCard: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 10, gap: 12 }, eventImage: { width: 82, height: 82, borderRadius: 10 }, eventInfo: { flex: 1, justifyContent: 'center' }, eventTag: { color: colors.primaryLight, fontSize: 9, fontWeight: '800', letterSpacing: 0.5 }, eventName: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 5 }, eventMeta: { color: colors.muted, fontSize: 10, marginTop: 5 },
  method: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 12, marginBottom: 10 }, methodSelected: { borderColor: colors.primary, backgroundColor: '#2D201C' }, methodIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#353130', alignItems: 'center', justifyContent: 'center', marginRight: 12 }, methodIconSelected: { backgroundColor: '#6A3025' }, methodSymbol: { color: colors.text, fontSize: 24 }, methodInfo: { flex: 1 }, methodTitle: { color: colors.text, fontSize: 13, fontWeight: '800' }, methodSubtitle: { color: colors.muted, fontSize: 10, marginTop: 4 }, radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: '#7B7470', alignItems: 'center', justifyContent: 'center' }, radioSelected: { borderColor: colors.primary }, radioCenter: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  breakdown: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 }, breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 }, breakdownLabel: { color: colors.muted, fontSize: 12, flex: 1 }, breakdownValue: { color: colors.text, fontSize: 12, fontWeight: '600' }, divider: { height: 1, backgroundColor: colors.border, marginVertical: 2 }, totalLabel: { color: colors.text, fontSize: 14, fontWeight: '800' }, totalValue: { color: colors.primaryLight, fontSize: 17, fontWeight: '900' }, buyer: { color: colors.muted, fontSize: 11, marginTop: 15 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 14, backgroundColor: colors.nav, borderTopWidth: 1, borderTopColor: colors.border }, footerLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 }, footerTotal: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 3 }, payButton: { backgroundColor: colors.primary, borderRadius: 24, paddingLeft: 18, paddingRight: 9, height: 46, flexDirection: 'row', alignItems: 'center', gap: 14 }, payText: { color: colors.text, fontSize: 13, fontWeight: '800' }, payArrow: { color: colors.bg, backgroundColor: colors.text, width: 28, height: 28, borderRadius: 14, overflow: 'hidden', textAlign: 'center', textAlignVertical: 'center', fontSize: 19 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.65)' }, sheet: { backgroundColor: '#242222', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 12 }, sheetHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#6C6663', alignSelf: 'center', marginBottom: 22 }, sheetKicker: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', letterSpacing: 1 }, sheetTitle: { color: colors.text, fontSize: 23, fontWeight: '800', marginTop: 6 }, sheetText: { color: colors.muted, fontSize: 13, marginTop: 18 }, sheetAmount: { color: colors.text, fontSize: 34, fontWeight: '900', marginTop: 5 }, sheetNote: { color: colors.muted, fontSize: 12, lineHeight: 18, marginVertical: 18 }, error: { color: colors.danger, fontSize: 12, marginBottom: 14 }, sheetGap: { marginTop: 10 }, cancel: { alignItems: 'center', paddingVertical: 18 }, cancelText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
});
