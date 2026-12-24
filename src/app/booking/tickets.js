import React from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import KubaiIcon from '../../components/KubaiIcon';
import TierCard from '../../components/TierCard';
import { useBooking } from '../../context/BookingContext';
import { formatRupiah } from '../../theme';

const ui = { page: '#EFF3F9', ink: '#101217', muted: '#777D88', coral: '#F05B3F', border: '#E6EAF0' };

export default function BookingTicketsScreen() {
  const { event, qty, setTierQty } = useBooking();
  const insets = useSafeAreaInsets();
  if (!event) return <View style={styles.empty}><Text style={styles.emptyText}>Pilih event terlebih dahulu.</Text><TouchableOpacity onPress={() => router.replace('/')}><Text style={styles.emptyLink}>Lihat event</Text></TouchableOpacity></View>;

  const selected = event.tiers.filter((tier) => (qty[tier.id] || 0) > 0);
  const count = selected.reduce((sum, tier) => sum + qty[tier.id], 0);
  const subtotal = selected.reduce((sum, tier) => sum + tier.price * qty[tier.id], 0);
  const fee = count * 5000;
  const label = selected.map((tier) => qty[tier.id] + ' × ' + tier.name).join('  ·  ');
  const back = () => router.canGoBack() ? router.back() : router.replace('/event/' + event.id);

  return <View style={styles.page}><StatusBar barStyle="dark-content" backgroundColor={ui.page} /><View style={styles.screen}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.roundButton} onPress={back} accessibilityRole="button" accessibilityLabel="Kembali ke event"><Text style={styles.backGlyph}>‹</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>Select Tickets</Text>
        <TouchableOpacity style={styles.roundButton} onPress={() => router.push('/event/' + event.id)} accessibilityRole="button" accessibilityLabel="Lihat detail event"><Text style={styles.moreGlyph}>···</Text></TouchableOpacity>
      </View>

      <View style={styles.eventCard}>
        <Image source={{ uri: event.image }} style={styles.eventImage} resizeMode="cover" />
        <View style={styles.eventInfo}>
          <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
          <View style={styles.metaRow}><KubaiIcon name="calendar" size={13} /><Text style={styles.eventMeta} numberOfLines={1}>{event.date} · {event.time}</Text></View>
          <View style={styles.metaRow}><KubaiIcon name="map-pin" size={13} /><Text style={styles.eventMeta} numberOfLines={1}>{event.location}</Text></View>
        </View>
      </View>

      <LinearGradient colors={['#FFF0E5', '#FCEBEF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promo}><View style={styles.promoCircle}><Text style={styles.promoBolt}>ϟ</Text></View><Text style={styles.promoText}>Pilih tiket favoritmu sekarang. Harga dan stok bisa berubah sewaktu-waktu.</Text></LinearGradient>

      <View style={styles.headingRow}><Text style={styles.heading}>Choose your pass</Text><Text style={styles.tierCount}>{event.tiers.length} tiers</Text></View>
      {event.tiers.map((tier) => <TierCard key={tier.id} tier={tier} qty={qty[tier.id] || 0} onChange={(value) => setTierQty(tier.id, value)} />)}
      <Text style={styles.helper}>{count ? count + ' tiket dipilih' : 'Pilih minimal 1 tiket untuk melanjutkan.'}</Text>
    </ScrollView>

    <LinearGradient colors={['#101115', '#28191C', '#101115']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.summaryRow}><Text style={styles.summaryLabel} numberOfLines={1}>{count ? label : 'Belum ada tiket'}</Text><Text style={styles.summaryValue}>{formatRupiah(subtotal)}</Text></View>
      <View style={styles.summaryRow}><Text style={styles.feeLabel}>Service fee</Text><Text style={styles.feeValue}>{formatRupiah(fee)}</Text></View>
      <View style={styles.divider} />
      <View style={styles.bottomRow}>
        <View><View style={styles.secureRow}><Text style={styles.secureDot}>◈</Text><Text style={styles.secureText}>Secure checkout</Text></View><Text style={styles.totalCaption}>Total</Text><Text style={styles.total}>{formatRupiah(subtotal + fee)}</Text></View>
        <TouchableOpacity style={styles.nextWrap} onPress={() => router.push('/booking/summary')} disabled={!count} accessibilityRole="button" accessibilityState={{ disabled: !count }}><LinearGradient colors={count ? ['#F78A35', '#EE4962'] : ['#777B84', '#777B84']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.nextButton}><Text style={styles.nextText}>Lanjut</Text><View style={styles.nextArrow}><Text style={styles.nextArrowText}>→</Text></View></LinearGradient></TouchableOpacity>
      </View>
    </LinearGradient>
  </View></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ui.page, alignItems: 'center' },
  screen: { flex: 1, width: '100%', maxWidth: 500, backgroundColor: ui.page },
  empty: { flex: 1, backgroundColor: ui.page, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: ui.ink, fontSize: 16, fontWeight: '700' }, emptyLink: { color: ui.coral, marginTop: 10 },
  content: { paddingHorizontal: 20, paddingBottom: 25 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  roundButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#BAC2CC', shadowOpacity: 0.12, shadowRadius: 6, elevation: 2 },
  backGlyph: { color: ui.ink, fontSize: 27, lineHeight: 31, marginTop: -3 },
  moreGlyph: { color: ui.ink, fontSize: 23, lineHeight: 23, marginTop: -9, fontWeight: '800' },
  headerTitle: { color: ui.ink, fontSize: 14, fontWeight: '800' },
  eventCard: { flexDirection: 'row', gap: 10, backgroundColor: '#FFFFFF', borderRadius: 21, padding: 8, shadowColor: '#AFBBCB', shadowOpacity: 0.13, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  eventImage: { width: 59, height: 59, borderRadius: 14, backgroundColor: '#D7D9DF' },
  eventInfo: { flex: 1, minWidth: 0, justifyContent: 'center', paddingRight: 7 },
  eventTitle: { color: ui.ink, fontSize: 12, fontWeight: '800', marginBottom: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  eventMeta: { color: '#5D626C', fontSize: 9, flex: 1 },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#FFF0EA', borderWidth: 1, borderColor: '#F7C8B6', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 9, marginTop: 11 },
  promoCircle: { width: 27, height: 27, borderRadius: 14, backgroundColor: ui.coral, alignItems: 'center', justifyContent: 'center' },
  promoBolt: { color: '#FFFFFF', fontSize: 20, lineHeight: 24 },
  promoText: { color: ui.ink, fontSize: 10, lineHeight: 14, fontWeight: '600', flex: 1 },
  headingRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 17, marginBottom: 10 },
  heading: { color: ui.ink, fontSize: 17, fontWeight: '800' },
  tierCount: { color: ui.muted, fontSize: 10 },
  helper: { color: ui.muted, fontSize: 10, textAlign: 'center', marginTop: 5 },
  footer: { backgroundColor: '#101115', borderTopLeftRadius: 25, borderTopRightRadius: 25, paddingHorizontal: 22, paddingTop: 18, shadowColor: '#101115', shadowOpacity: 0.22, shadowRadius: 14, shadowOffset: { width: 0, height: -5 }, elevation: 10 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 5 },
  summaryLabel: { color: '#B8BAC2', fontSize: 11, flex: 1 },
  summaryValue: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  feeLabel: { color: '#9EA2AC', fontSize: 10 }, feeValue: { color: '#CED0D5', fontSize: 10 },
  divider: { height: 1, backgroundColor: '#44464B', marginTop: 9, marginBottom: 10 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  secureDot: { color: '#78D1AE', fontSize: 10 }, secureText: { color: '#D1D5D5', fontSize: 9 },
  totalCaption: { color: '#A9ADB7', fontSize: 9, marginTop: 3 },
  total: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  nextWrap: { borderRadius: 24, overflow: 'hidden' },
  nextButton: { height: 43, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 13, paddingLeft: 17, paddingRight: 5 },
  nextText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  nextArrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  nextArrowText: { color: ui.ink, fontSize: 21, lineHeight: 25 },
});
