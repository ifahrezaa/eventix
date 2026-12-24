import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import FilterChip from '../../components/FilterChip';
import StatusBadge from '../../components/StatusBadge';
import { listAllOrders, updateOrderStatus } from '../../services/orders';
import { colors, formatRupiah } from '../../theme';

const FILTERS = ['all', 'paid', 'pending', 'failed'];
const LABELS = { all: 'Semua', paid: 'Berhasil', pending: 'Menunggu', failed: 'Gagal' };

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => { listAllOrders().then(setOrders).catch((cause) => setError(cause.message)); }, []));
  const update = async (id, status) => { try { await updateOrderStatus(id, status); setOrders(await listAllOrders()); setError(''); } catch (cause) { setError(cause.message); } };
  const shown = filter === 'all' ? orders : orders.filter((order) => order.status === filter);
  return <View style={styles.container}>
    <Text style={styles.heading}>Pesanan pelanggan</Text><Text style={styles.sub}>{orders.length} transaksi tersimpan di perangkat ini</Text>
    {error ? <Text style={styles.error}>{error}</Text> : null}
    <View style={styles.filters}>{FILTERS.map((status) => <FilterChip key={status} label={LABELS[status]} active={filter === status} onPress={() => setFilter(status)} />)}</View>
    <FlatList data={shown} keyExtractor={(order) => order.id} contentContainerStyle={styles.list} ListEmptyComponent={<Text style={styles.empty}>Belum ada pesanan.</Text>} renderItem={({ item }) => <View style={styles.card}>
      <View style={styles.cardTop}><Text style={styles.event} numberOfLines={2}>{item.eventTitle}</Text><StatusBadge status={item.status} /></View>
      <Text style={styles.meta}>{item.id}</Text><Text style={styles.meta}>{item.buyer?.name} · {item.buyer?.phone || item.buyer?.email}</Text><Text style={styles.meta}>{item.count} tiket · {item.paymentMethod || 'Demo'}</Text>
      <Text style={styles.total}>{formatRupiah(item.total)}</Text>
      <View style={styles.actions}>{item.status !== 'paid' && <TouchableOpacity onPress={() => update(item.id, 'paid')}><Text style={styles.action}>Tandai berhasil</Text></TouchableOpacity>}{item.status !== 'failed' && <TouchableOpacity onPress={() => update(item.id, 'failed')}><Text style={styles.fail}>Tandai gagal</Text></TouchableOpacity>}</View>
    </View>} />
  </View>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.bg }, heading: { color: colors.text, fontSize: 24, fontWeight: '800', paddingHorizontal: 20, marginTop: 18 }, sub: { color: colors.muted, fontSize: 12, paddingHorizontal: 20, marginTop: 4 }, error: { color: colors.danger, paddingHorizontal: 20, marginTop: 10 }, filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20, marginTop: 18, marginBottom: 12 }, list: { paddingHorizontal: 20, paddingBottom: 35, gap: 11 }, empty: { color: colors.muted, textAlign: 'center', marginTop: 50 }, card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 15 }, cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, justifyContent: 'space-between' }, event: { color: colors.text, fontSize: 14, fontWeight: '800', flex: 1 }, meta: { color: colors.muted, fontSize: 11, marginTop: 5 }, total: { color: colors.primaryLight, fontSize: 17, fontWeight: '900', marginTop: 12 }, actions: { flexDirection: 'row', gap: 20, borderTopWidth: 1, borderColor: colors.border, marginTop: 14, paddingTop: 13 }, action: { color: colors.success, fontSize: 11, fontWeight: '800' }, fail: { color: colors.danger, fontSize: 11, fontWeight: '800' } });
