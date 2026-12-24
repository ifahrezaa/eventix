import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, formatRupiah } from '../theme';

export default function EventCard({ item, onPress, size = 'grid' }) {
  const wide = size === 'wide';
  return <TouchableOpacity style={[styles.card, { width: wide ? 194 : 162 }]} onPress={() => onPress(item)} activeOpacity={0.85}>
    <View style={styles.imageWrap}>
      <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
      <Text style={styles.tag}>{item.tag.toUpperCase()}</Text>
    </View>
    <View style={styles.body}>
      <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
      <Text style={styles.meta} numberOfLines={1}>{item.location}</Text>
      <View style={styles.bottom}><Text style={styles.price}>{formatRupiah(item.tiers[0].price)}</Text><Text style={styles.arrow}>↗</Text></View>
    </View>
  </TouchableOpacity>;
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  imageWrap: { height: 108, backgroundColor: '#51291F' }, image: { width: '100%', height: '100%' },
  tag: { position: 'absolute', left: 9, top: 9, color: colors.text, backgroundColor: colors.primary, borderRadius: 8, overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 4, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  body: { padding: 10 }, title: { color: colors.text, fontSize: 13, fontWeight: '800', minHeight: 34, lineHeight: 17 },
  meta: { color: colors.muted, fontSize: 10, marginTop: 5 }, bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 },
  price: { color: colors.primaryLight, fontSize: 11, fontWeight: '800' }, arrow: { color: colors.text, fontSize: 17 },
});
