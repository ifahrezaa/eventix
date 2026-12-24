import React, { useEffect, useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import Button from '../../../components/Button';
import TextField from '../../../components/TextField';
import { useEvents } from '../../../context/EventsContext';
import { CATEGORIES } from '../../../data/events';
import { discardPickedEventImage, persistPickedEventImage } from '../../../services/eventImages';
import { colors } from '../../../theme';

const empty = { title: '', isoDate: '', time: '', location: '', organizer: '', image: '', tag: 'Live', group: 'local', about: '', lineup: '', price: '' };

export default function AdminEventForm() {
  const { id } = useLocalSearchParams();
  const { getEvent, saveEvent } = useEvents();
  const existing = id === 'new' ? null : getEvent(id);
  const [form, setForm] = useState(() => existing ? { title: existing.title, isoDate: existing.isoDate, time: existing.time, location: existing.location, organizer: existing.organizer, image: existing.image, tag: existing.tag, group: existing.group, about: existing.about, lineup: existing.lineup.join(', '), price: String(existing.tiers[0].price) } : empty);
  const [pickedImage, setPickedImage] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  useEffect(() => () => {
    if (Platform.OS === 'web' && pickedImage?.uri?.startsWith('blob:')) URL.revokeObjectURL(pickedImage.uri);
  }, [pickedImage]);
  const set = (key, value) => { setForm((current) => ({ ...current, [key]: value })); setError(''); };
  const pickImage = async () => {
    if (picking) return;
    setPicking(true);
    setError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
      if (!result.canceled && result.assets?.[0]) setPickedImage(result.assets[0]);
    } catch { setError('Gagal membuka galeri. Coba lagi.'); }
    finally { setPicking(false); }
  };
  const submit = async () => {
    const price = Number(form.price);
    if (!form.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(form.isoDate) || Number.isNaN(Date.parse(`${form.isoDate}T00:00:00`)) || !form.time.trim() || !form.location.trim() || !form.organizer.trim() || !(pickedImage || form.image) || !form.about.trim() || !Number.isFinite(price) || price <= 0) {
      setError('Lengkapi semua kolom termasuk gambar. Tanggal harus YYYY-MM-DD dan harga harus lebih dari nol.'); return;
    }
    setSaving(true);
    let newImage;
    try {
      const image = pickedImage ? (newImage = await persistPickedEventImage(pickedImage)) : form.image;
      const date = form.isoDate.split('-').reverse().join(' / ');
      const baseTiers = existing?.tiers ?? [
        { id: 'regular', name: 'Regular', perks: 'Akses area festival', stock: 200 },
        { id: 'vip', name: 'VIP', perks: 'Area depan + merchandise', stock: 80 },
        { id: 'vvip', name: 'VVIP', perks: 'Meet & greet + area eksklusif', stock: 20 },
      ];
      await saveEvent({ ...existing, id: existing?.id ?? `event_${Date.now()}`, title: form.title.trim(), isoDate: form.isoDate, date, time: form.time.trim(), location: form.location.trim(), organizer: form.organizer.trim(), image, tag: form.tag, group: form.group, about: form.about.trim(), lineup: form.lineup.split(',').map((name) => name.trim()).filter(Boolean), coords: existing?.coords ?? null, tiers: baseTiers.map((tier, index) => ({ ...tier, price: price * (index === 0 ? 1 : index === 1 ? 2 : 4) })) });
      router.back();
    } catch (cause) {
      if (newImage) {
        try { discardPickedEventImage(newImage); } catch { /* Keep the original save error visible. */ }
      }
      setError(cause.message || 'Event gagal disimpan.');
    }
    finally { setSaving(false); }
  };
  if (id !== 'new' && !existing) return <View style={styles.container}><Text style={styles.title}>Event tidak ditemukan.</Text></View>;
  return <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.title}>{existing ? 'Ubah event' : 'Event baru'}</Text><Text style={styles.sub}>Perubahan akan langsung terlihat di halaman pelanggan.</Text>
    <TextField label="Judul event" value={form.title} onChangeText={(value) => set('title', value)} placeholder="Nama event" />
    <TextField label="Tanggal (YYYY-MM-DD)" value={form.isoDate} onChangeText={(value) => set('isoDate', value)} placeholder="2027-12-22" autoCapitalize="none" />
    <TextField label="Waktu" value={form.time} onChangeText={(value) => set('time', value)} placeholder="19.00 - 22.00" />
    <TextField label="Lokasi" value={form.location} onChangeText={(value) => set('location', value)} placeholder="Venue, Kota" />
    <TextField label="Penyelenggara" value={form.organizer} onChangeText={(value) => set('organizer', value)} placeholder="Nama organizer" />
    <Text style={styles.label}>Gambar event</Text>
    <TouchableOpacity style={styles.imagePicker} onPress={pickImage} disabled={picking || saving} accessibilityRole="button" accessibilityLabel={pickedImage || form.image ? 'Ganti gambar event' : 'Pilih gambar event'}>
      {pickedImage || form.image ? <Image source={{ uri: pickedImage?.uri || form.image }} style={styles.preview} resizeMode="cover" /> : <View style={styles.imageEmpty}><Text style={styles.imageSymbol}>＋</Text><Text style={styles.imageHint}>Pilih gambar dari galeri</Text></View>}
      <View style={styles.imageAction}><Text style={styles.imageActionText}>{picking ? 'Membuka galeri…' : pickedImage || form.image ? 'Ganti gambar' : 'Pilih gambar'}</Text></View>
    </TouchableOpacity>
    <TextField label="Harga tiket Regular (Rp)" value={form.price} onChangeText={(value) => set('price', value)} placeholder="150000" keyboardType="numeric" />
    <Text style={styles.label}>Kategori</Text><View style={styles.options}>{CATEGORIES.filter((category) => category !== 'Semua').map((category) => <TouchableOpacity key={category} style={[styles.option, form.tag === category && styles.selected]} onPress={() => set('tag', category)}><Text style={styles.optionText}>{category}</Text></TouchableOpacity>)}</View>
    <Text style={styles.label}>Grup</Text><View style={styles.options}>{['local', 'global'].map((group) => <TouchableOpacity key={group} style={[styles.option, form.group === group && styles.selected]} onPress={() => set('group', group)}><Text style={styles.optionText}>{group === 'local' ? 'Lokal' : 'Global'}</Text></TouchableOpacity>)}</View>
    <TextField label="Deskripsi" value={form.about} onChangeText={(value) => set('about', value)} placeholder="Ceritakan tentang event" multiline style={styles.multiline} />
    <TextField label="Lineup (pisahkan dengan koma)" value={form.lineup} onChangeText={(value) => set('lineup', value)} placeholder="Artis A, Artis B" />
    {error ? <Text style={styles.error}>{error}</Text> : null}
    <Button title={existing ? 'Simpan perubahan' : 'Buat event'} loading={saving} onPress={submit} />
  </ScrollView>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.bg }, content: { padding: 20, paddingBottom: 40 }, title: { color: colors.text, fontSize: 25, fontWeight: '800' }, sub: { color: colors.muted, fontSize: 12, marginTop: 5, marginBottom: 24 }, label: { color: colors.accent, fontSize: 13, fontWeight: '600', marginBottom: 8 }, imagePicker: { borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, overflow: 'hidden', marginBottom: 18 }, preview: { width: '100%', height: 180 }, imageEmpty: { height: 150, justifyContent: 'center', alignItems: 'center' }, imageSymbol: { color: colors.primaryLight, fontSize: 35 }, imageHint: { color: colors.muted, fontSize: 12, marginTop: 4 }, imageAction: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border }, imageActionText: { color: colors.primaryLight, fontSize: 13, fontWeight: '800' }, options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }, option: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }, selected: { borderColor: colors.primary, backgroundColor: '#673125' }, optionText: { color: colors.text, fontSize: 11, fontWeight: '700' }, multiline: { minHeight: 90, textAlignVertical: 'top' }, error: { color: colors.danger, fontSize: 12, marginBottom: 14 } });
