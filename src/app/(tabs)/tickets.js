import React, { useCallback, useState } from 'react';
import { FlatList, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import FilterChip from '../../components/FilterChip';
import { useAuth } from '../../context/AuthContext';
import { listOrders } from '../../services/orders';
import { colors } from '../../theme';

const TABS = [
  { key: 'active', label: 'Aktif' },
  { key: 'past', label: 'Lampau' },
];

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function TicketsScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('active');

  useFocusEffect(
    useCallback(() => {
      listOrders(user.id).then((all) => setOrders(all.filter((o) => o.status === 'paid')));
    }, [user.id])
  );

  const today = todayIso();
  const shown = orders.filter((o) => (tab === 'active' ? o.eventIsoDate >= today : o.eventIsoDate < today));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Text style={styles.title}>Tiket Saya</Text>
      <View style={styles.chips}>
        {TABS.map((t) => (
          <FilterChip key={t.key} label={t.label} active={tab === t.key} onPress={() => setTab(t.key)} />
        ))}
      </View>

      <FlatList
        data={shown}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tab === 'active' ? 'Belum ada tiket aktif. Yuk cari event!' : 'Belum ada tiket lampau.'}
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => router.push(`/ticket/${item.id}`)} activeOpacity={0.85}>
            <Image source={{ uri: item.eventImage }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>{item.eventTitle}</Text>
              <Text style={styles.meta}>{item.eventDate} · {item.eventTime}</Text>
              <Text style={styles.meta} numberOfLines={1}>{item.eventLocation}</Text>
              <Text style={styles.count}>{item.count} tiket · {item.id}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, paddingHorizontal: 20, marginBottom: 16 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 110, gap: 12 },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 70, height: 70, borderRadius: 10 },
  name: { color: colors.text, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  meta: { color: colors.accent, fontSize: 11, marginBottom: 2 },
  count: { color: colors.muted, fontSize: 11, marginTop: 4 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 60 },
});
