import React, { useCallback, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventsContext';
import { checkInTicket } from '../../services/checkin';
import { colors } from '../../theme';

export default function StaffScanScreen() {
  const { eventId } = useLocalSearchParams();
  const { getEvent } = useEvents();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const event = getEvent(eventId);
  const [permission, requestPermission] = useCameraPermissions();
  const [focused, setFocused] = useState(false);
  const [scanning, setScanning] = useState(true);
  const [torch, setTorch] = useState(false);
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const busy = useRef(false);

  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));

  const verify = async (value) => {
    if (busy.current || !event) return;
    busy.current = true;
    setScanning(false);
    try {
      setResult(await checkInTicket(value, event.id, user.id));
    } catch {
      setResult({ ok: false, message: 'Gagal memeriksa tiket. Coba lagi.' });
    } finally {
      busy.current = false;
    }
  };

  const reset = () => { setCode(''); setResult(null); setScanning(true); };
  const cameraReady = Platform.OS !== 'web' && focused && scanning && permission?.granted;

  return <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} keyboardShouldPersistTaps="handled">
    <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Kembali ke daftar event"><Text style={styles.backText}>‹  Kembali</Text></TouchableOpacity>
    <Text style={styles.kicker}>VERIFIKASI TIKET</Text>
    <Text style={styles.title}>Pindai QR tiket</Text>
    <Text style={styles.event}>{event?.title || 'Event tidak ditemukan'}</Text>
    {!event && <Text style={styles.error}>Pilih event yang tersedia dari halaman petugas.</Text>}
    {event && <>
      <View style={styles.cameraBox}>
        {cameraReady ? <CameraView style={styles.camera} facing="back" enableTorch={torch} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => verify(data)} /> :
          <View style={styles.cameraPlaceholder}><Text style={styles.cameraSymbol}>▣</Text><Text style={styles.cameraText}>{result ? 'Hasil pemeriksaan' : Platform.OS === 'web' ? 'Kamera QR tersedia di aplikasi ponsel' : permission?.granted ? 'Kamera siap dipakai' : 'Izinkan kamera untuk memindai QR'}</Text></View>}
        {cameraReady && <View pointerEvents="none" style={styles.scanFrame} />}
      </View>
      {!permission?.granted && Platform.OS !== 'web' && <Button title="Izinkan kamera" onPress={requestPermission} style={styles.cameraButton} />}
      {cameraReady && <TouchableOpacity onPress={() => setTorch((current) => !current)} style={styles.torch}><Text style={styles.torchText}>{torch ? 'Matikan lampu' : 'Nyalakan lampu'}</Text></TouchableOpacity>}
      {result && <View style={[styles.result, result.ok ? styles.resultOk : styles.resultError]}><Text style={[styles.resultTitle, { color: result.ok ? colors.success : colors.danger }]}>{result.ok ? 'TIKET VALID' : 'TIKET DITOLAK'}</Text><Text style={styles.resultMessage}>{result.message}</Text>{result.ok && <Text style={styles.resultDetail}>{result.buyerName} · Tiket {result.ticketNumber} dari {result.ticketCount}{'\n'}{result.orderId}</Text>}</View>}
      {result && <Button title="Pindai tiket berikutnya" onPress={reset} style={styles.nextButton} />}
      <Text style={styles.manualLabel}>MASUKKAN KODE SECARA MANUAL</Text>
      <TextInput style={styles.input} value={code} onChangeText={setCode} placeholder="GTX1|ORD-...|1" placeholderTextColor={colors.inactive} autoCapitalize="characters" autoCorrect={false} accessibilityLabel="Kode tiket" />
      <Button title="Periksa kode" onPress={() => verify(code.trim())} disabled={!code.trim()} style={styles.manualButton} />
      <Text style={styles.note}>Setiap QR hanya berlaku untuk satu tiket dan satu kali masuk. Pilih event yang sesuai sebelum memindai.</Text>
    </>}
  </ScrollView>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg }, content: { paddingHorizontal: 22, paddingBottom: 42 }, back: { alignSelf: 'flex-start', paddingVertical: 8 }, backText: { color: colors.text, fontSize: 16, fontWeight: '700' }, kicker: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', letterSpacing: 1.3, marginTop: 24 }, title: { color: colors.text, fontSize: 29, fontWeight: '900', marginTop: 7 }, event: { color: colors.muted, fontSize: 13, marginTop: 8, marginBottom: 20 }, error: { color: colors.danger },
  cameraBox: { height: 310, borderRadius: 18, overflow: 'hidden', backgroundColor: '#242323', justifyContent: 'center', alignItems: 'center' }, camera: { width: '100%', height: '100%' }, cameraPlaceholder: { alignItems: 'center', padding: 20 }, cameraSymbol: { color: colors.primaryLight, fontSize: 62 }, cameraText: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 8 }, scanFrame: { position: 'absolute', width: 210, height: 210, borderWidth: 3, borderColor: colors.primaryLight, borderRadius: 18 }, cameraButton: { marginTop: 12 }, torch: { alignSelf: 'center', padding: 12 }, torchText: { color: colors.primaryLight, fontWeight: '700' },
  result: { borderRadius: 16, borderWidth: 1, padding: 18, marginTop: 16 }, resultOk: { backgroundColor: '#17352C', borderColor: colors.success }, resultError: { backgroundColor: '#3A2020', borderColor: colors.danger }, resultTitle: { fontWeight: '900', fontSize: 13, letterSpacing: 1 }, resultMessage: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 8 }, resultDetail: { color: colors.muted, fontSize: 12, marginTop: 8, lineHeight: 19 }, nextButton: { marginTop: 12 }, manualLabel: { color: colors.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 28, marginBottom: 10 }, input: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 13, color: colors.text, fontSize: 13, paddingHorizontal: 15, height: 52 }, manualButton: { marginTop: 10 }, note: { color: colors.muted, fontSize: 11, lineHeight: 18, marginTop: 18 },
});
