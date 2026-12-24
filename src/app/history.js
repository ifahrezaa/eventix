import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FilterChip from '../components/FilterChip';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { listOrders } from '../services/orders';
import { colors, formatRupiah } from '../theme';

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'paid', label: 'Berhasil' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'failed', label: 'Gagal' },
];

const formatDate = (ts) =>
  new Date(ts).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    listOrders(user.id).then(setOrders);
  }, [user.id]);

  const shown = useMemo(
    () => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter]
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Kembali ke profil"
          onPress={() => router.replace('/profile')}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Riwayat Transaksi</Text>
      </View>

      <FlatList
        horizontal
        data={FILTERS}
        keyExtractor={(f) => f.key}
        showsHorizontalScrollIndicator={false}
        style={styles.chipsWrap}
        contentContainerStyle={styles.chips}
        renderItem={({ item }) => (
          <FilterChip label={item.label} active={filter === item.key} onPress={() => setFilter(item.key)} />
        )}
      />

      <FlatList
        data={shown}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Belum ada transaksi.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.event} numberOfLines={1}>{item.eventTitle}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.meta}>{formatDate(item.createdAt)} · {item.count} tiket · {item.id}</Text>
            <Text style={styles.total}>{formatRupiah(item.total)}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 8, gap: 14 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  backIcon: { color: colors.text, fontSize: 32, lineHeight: 36, marginTop: -3 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  chipsWrap: { flexGrow: 0, marginTop: 16 },
  chips: { paddingHorizontal: 20, gap: 8 },
  list: { padding: 20, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  event: { color: colors.text, fontSize: 14, fontWeight: '700', flex: 1 },
  meta: { color: colors.accent, fontSize: 11 },
  total: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 4 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 60 },
});
