import React, { useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../../components/Button';
import { useEvents } from '../../context/EventsContext';
import { colors, formatRupiah } from '../../theme';

export default function AdminEventsScreen() {
  const { events, deleteEvent } = useEvents();
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');
  const remove = async (id) => { try { await deleteEvent(id); setConfirmId(null); } catch (cause) { setError(cause.message); } };
  return <View style={styles.container}>
    <View style={styles.intro}><Text style={styles.heading}>Daftar event</Text><Text style={styles.sub}>{events.length} event tersedia untuk pelanggan</Text><Button title="+ Tambah event" onPress={() => router.push('/admin/event/new')} style={styles.add} />{error ? <Text style={styles.error}>{error}</Text> : null}</View>
    <FlatList data={events} keyExtractor={(event) => event.id} contentContainerStyle={styles.list} ListEmptyComponent={<Text style={styles.empty}>Belum ada event.</Text>} renderItem={({ item }) => <View style={styles.card}>
      <View style={styles.cardTop}><Image source={{ uri: item.image }} style={styles.image} /><View style={styles.info}><Text style={styles.tag}>{item.tag.toUpperCase()} · {item.isoDate}</Text><Text style={styles.name} numberOfLines={2}>{item.title}</Text><Text style={styles.meta}>{item.location}</Text><Text style={styles.price}>Mulai {formatRupiah(item.tiers[0].price)}</Text></View></View>
      {confirmId === item.id ? <View style={styles.actions}><Text style={styles.confirm}>Hapus event ini?</Text><TouchableOpacity onPress={() => setConfirmId(null)}><Text style={styles.link}>Batal</Text></TouchableOpacity><TouchableOpacity onPress={() => remove(item.id)}><Text style={styles.danger}>Hapus</Text></TouchableOpacity></View> : <View style={styles.actions}><TouchableOpacity onPress={() => router.push(`/admin/event/${item.id}`)}><Text style={styles.link}>Ubah event</Text></TouchableOpacity><TouchableOpacity onPress={() => setConfirmId(item.id)}><Text style={styles.danger}>Hapus</Text></TouchableOpacity></View>}
    </View>} />
  </View>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.bg }, intro: { padding: 20 }, heading: { color: colors.text, fontSize: 24, fontWeight: '800' }, sub: { color: colors.muted, fontSize: 12, marginTop: 5 }, add: { marginTop: 18 }, error: { color: colors.danger, marginTop: 10 }, list: { paddingHorizontal: 20, paddingBottom: 30, gap: 11 }, empty: { color: colors.muted, textAlign: 'center', marginTop: 40 }, card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 11 }, cardTop: { flexDirection: 'row', gap: 12 }, image: { width: 90, height: 90, borderRadius: 10 }, info: { flex: 1 }, tag: { color: colors.primaryLight, fontSize: 9, fontWeight: '800' }, name: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 5 }, meta: { color: colors.muted, fontSize: 10, marginTop: 4 }, price: { color: colors.accent, fontSize: 11, fontWeight: '800', marginTop: 5 }, actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 20, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 12 }, confirm: { color: colors.text, fontSize: 11, flex: 1 }, link: { color: colors.primaryLight, fontSize: 12, fontWeight: '800' }, danger: { color: colors.danger, fontSize: 12, fontWeight: '800' } });
