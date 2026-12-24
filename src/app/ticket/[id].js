import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library';
import QRCode from 'react-native-qrcode-svg';
import { captureRef } from 'react-native-view-shot';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { getOrder } from '../../services/orders';
import { makeTicketCode } from '../../services/checkin';
import { colors } from '../../theme';

export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [order, setOrder] = useState(null);
  const [activeTicket, setActiveTicket] = useState(1);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef(null);
  useEffect(() => {
    let active = true;
    getOrder(id, user.id).then((result) => {
      if (!active) return;
      setActiveTicket(1);
      setOrder(result?.status === 'paid' ? result : null);
    });
    return () => { active = false; };
  }, [id, user.id]);
  const download = async () => {
    setSaving(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Izin ditolak', 'Izinkan akses galeri untuk menyimpan QR.'); return; }
      const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
      await MediaLibrary.Asset.create(uri);
      Alert.alert('Tersimpan', 'Tiket disimpan ke galeri.');
    } catch { Alert.alert('Gagal', 'Tiket tidak dapat disimpan.'); }
    finally { setSaving(false); }
  };
  const back = () => router.canGoBack() ? router.back() : router.replace('/tickets');
  if (!order) return <View style={styles.container}><TouchableOpacity onPress={back} style={[styles.top, { paddingTop: insets.top + 12 }]}><Text style={styles.topText}>‹  Kembali</Text></TouchableOpacity><Text style={styles.missing}>Tiket tidak ditemukan.</Text></View>;
  const ticketSlots = order.items.flatMap((item) => Array.from({ length: item.qty }, () => item.name));
  const code = makeTicketCode(order.id, activeTicket);
  const used = order.checkIns?.some((entry) => entry.ticketNumber === activeTicket);
  return <View style={styles.container}>
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}><TouchableOpacity onPress={back} style={styles.back} accessibilityLabel="Kembali ke tiket"><Text style={styles.backText}>‹</Text></TouchableOpacity><Text style={styles.topTitle}>Tiket saya</Text><View style={styles.back} /></View>
      <Text style={styles.kicker}>TERKONFIRMASI · {order.id}</Text>
      <Text style={styles.heading}>Sampai jumpa di<Text style={styles.headingItalic}>{'\n'}panggung.</Text></Text>
      <Text style={styles.subheading}>{order.count} tiket siap digunakan</Text>
      <View ref={cardRef} collapsable={false} style={styles.pass}>
        <View style={styles.passImageWrap}><Image source={{ uri: order.eventImage }} style={styles.passImage} /><View style={styles.passImageShade} /><Text style={styles.passImageTitle}>{order.eventTitle}</Text></View>
        <View style={styles.passBody}>
          <Text style={styles.venue} numberOfLines={2}>{order.eventLocation}</Text>
          <View style={styles.details}>
            <View style={styles.detail}><Text style={styles.label}>TANGGAL</Text><Text style={styles.value}>{order.eventDate}</Text></View>
            <View style={styles.detail}><Text style={styles.label}>WAKTU</Text><Text style={styles.value}>{order.eventTime}</Text></View>
            <View style={styles.detail}><Text style={styles.label}>PEMESAN</Text><Text style={styles.value}>{order.buyer?.name}</Text></View>
            <View style={styles.detail}><Text style={styles.label}>TIKET</Text><Text style={styles.value}>{order.count} orang</Text></View>
          </View>
        </View>
        <View style={styles.perforation}><View style={styles.cutLeft} /><View style={styles.dashes} /><View style={styles.cutRight} /></View>
        {order.count > 1 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ticketPicker}>{ticketSlots.map((tier, index) => <TouchableOpacity key={index} style={[styles.ticketChip, activeTicket === index + 1 && styles.ticketChipActive]} onPress={() => setActiveTicket(index + 1)} accessibilityRole="button" accessibilityLabel={`Tiket ${index + 1}, ${tier}`}><Text style={[styles.ticketChipText, activeTicket === index + 1 && styles.ticketChipTextActive]}>#{index + 1} {tier}</Text></TouchableOpacity>)}</ScrollView>}
        <View style={styles.qrSection}><QRCode value={code} size={Math.min(width - 130, 190)} color="#101011" backgroundColor="#FFFFFF" /><View style={styles.qrInfo}><Text style={styles.scanTitle}>{used ? 'Tiket sudah digunakan' : `Tiket ${activeTicket} dari ${order.count}`}</Text><Text style={styles.scanSub}>{ticketSlots[activeTicket - 1]} · Tunjukkan QR ini kepada petugas saat masuk.</Text><Text style={styles.orderCode}>{code}</Text></View></View>
      </View>
      {Platform.OS !== 'web' && <Button title="Simpan tiket ke galeri" onPress={download} loading={saving} style={styles.save} />}
      <Text style={styles.note}>Simpan kode ini dan tunjukkan saat memasuki venue.</Text>
    </ScrollView>
  </View>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#D94B32' }, content: { paddingHorizontal: 22, paddingBottom: 42 }, top: { paddingHorizontal: 22 }, topText: { color: colors.text, fontSize: 20 }, missing: { color: colors.text, padding: 24 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, back: { width: 38, height: 38, justifyContent: 'center' }, backText: { color: colors.text, fontSize: 32, lineHeight: 36 }, topTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  kicker: { color: '#FFE0D4', fontSize: 10, letterSpacing: 1.3, fontWeight: '800', marginTop: 35 }, heading: { color: colors.text, fontSize: 38, lineHeight: 41, fontWeight: '800', marginTop: 8, letterSpacing: -1.4 }, headingItalic: { fontStyle: 'italic', fontWeight: '400' }, subheading: { color: '#FFE4DC', fontSize: 13, marginTop: 12, marginBottom: 24 },
  pass: { borderRadius: 20, backgroundColor: '#FFFDFC', overflow: 'hidden' }, passImageWrap: { height: 128, margin: 12, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#743C2B' }, passImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' }, passImageShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' }, passImageTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', padding: 12 },
  passBody: { paddingHorizontal: 18, paddingBottom: 14 }, venue: { color: '#5B5552', fontSize: 12, marginBottom: 18 }, details: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 15 }, detail: { width: '50%' }, label: { color: '#817B77', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 }, value: { color: '#1C1B1A', fontSize: 12, fontWeight: '800', marginTop: 4 },
  perforation: { height: 22, flexDirection: 'row', alignItems: 'center' }, cutLeft: { width: 13, height: 26, borderTopRightRadius: 13, borderBottomRightRadius: 13, backgroundColor: '#D94B32' }, dashes: { flex: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#CFC9C5' }, cutRight: { width: 13, height: 26, borderTopLeftRadius: 13, borderBottomLeftRadius: 13, backgroundColor: '#D94B32' },
  ticketPicker: { paddingHorizontal: 16, paddingVertical: 10, gap: 7 }, ticketChip: { backgroundColor: '#F2EEEB', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 7 }, ticketChipActive: { backgroundColor: '#D94B32' }, ticketChipText: { color: '#5B5552', fontSize: 10, fontWeight: '700' }, ticketChipTextActive: { color: '#FFFFFF' },
  qrSection: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 }, qrInfo: { alignItems: 'center', marginTop: 12 }, scanTitle: { color: '#1C1B1A', fontSize: 14, fontWeight: '800' }, scanSub: { color: '#817B77', fontSize: 11, textAlign: 'center', marginTop: 4 }, orderCode: { color: '#9A9490', fontSize: 10, marginTop: 9 }, save: { backgroundColor: colors.bg, marginTop: 20 }, note: { color: '#FFE0D4', fontSize: 11, textAlign: 'center', marginTop: 16 },
});
