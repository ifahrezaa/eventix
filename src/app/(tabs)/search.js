import React, { useMemo, useState } from 'react';
import { FlatList, Image, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import FilterChip from '../../components/FilterChip';
import KubaiIcon from '../../components/KubaiIcon';
import { CATEGORIES } from '../../data/events';
import { useEvents } from '../../context/EventsContext';
import { colors } from '../../theme';

export default function SearchScreen() {
  const { events } = useEvents();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      const matchCat = category === 'Semua' || e.tag === category;
      const matchQ =
        !q || [e.title, e.location, e.organizer].some((s) => s.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [query, category, events]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Text style={styles.title}>Explore</Text>

      <View style={styles.searchBox}>
        <View style={styles.icon}><KubaiIcon name="search" size={20} /></View>
        <TextInput
          style={styles.input}
          placeholder="Cari event, artis, venue, atau kota"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsWrap}
        renderItem={({ item }) => (
          <FilterChip label={item} active={category === item} onPress={() => setCategory(item)} />
        )}
      />

      <Text style={styles.count}>{results.length} event ditemukan</Text>

      <FlatList
        data={results}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Tidak ada event yang cocok.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => router.push(`/event/${item.id}`)} activeOpacity={0.8}>
            <Image source={{ uri: item.image }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.rowMeta} numberOfLines={1}>{item.date} · {item.time}</Text>
              <Text style={styles.rowMeta} numberOfLines={1}>{item.location}</Text>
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: 12 },
  chipsWrap: { flexGrow: 0, marginTop: 14 },
  chips: { paddingHorizontal: 20, gap: 8 },
  count: { color: colors.accent, fontSize: 13, paddingHorizontal: 20, marginTop: 18, marginBottom: 10 },
  list: { paddingHorizontal: 20, paddingBottom: 110, gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 10,
  },
  thumb: { width: 60, height: 60, borderRadius: 10 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 4 },
  rowMeta: { fontSize: 11, color: colors.accent, marginBottom: 2 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 40 },
});
