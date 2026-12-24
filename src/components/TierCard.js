import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import KubaiIcon from './KubaiIcon';
import QuantityCounter from './QuantityCounter';
import { formatRupiah } from '../theme';

const icons = {
  regular: { name: 'ticket', tint: '#E4F1FF' },
  vip: { name: 'sparkle', tint: '#FBE6DD' },
  vvip: { name: 'star', tint: '#EEE8FF' },
};

export default function TierCard({ tier, qty, onChange }) {
  const icon = icons[tier.id] || icons.regular;
  const soldOut = tier.stock <= 0;
  return <View style={[styles.card, qty > 0 && styles.active, soldOut && styles.soldOut]}>
    <View style={[styles.icon, { backgroundColor: icon.tint }]}><KubaiIcon name={icon.name} size={22} /></View>
    <View style={styles.info}>
      <View style={styles.nameRow}><Text style={styles.name} numberOfLines={1}>{tier.name}</Text>{tier.id === 'vip' && <Text style={styles.popular}>Popular</Text>}</View>
      <Text style={styles.perks} numberOfLines={1}>{tier.perks}</Text>
      <Text style={styles.price}>{formatRupiah(tier.price)}</Text>
    </View>
    {soldOut ? <Text style={styles.soldOutText}>Habis</Text> : <QuantityCounter value={qty} onChange={onChange} max={Math.min(tier.stock, 6)} />}
  </View>;
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 82, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#FFFFFF', borderRadius: 20, paddingHorizontal: 11, paddingVertical: 11, marginBottom: 9, shadowColor: '#A3ADBD', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  active: { borderColor: '#F06C45', shadowColor: '#F06C45', shadowOpacity: 0.16 },
  soldOut: { opacity: 0.55 },
  icon: { width: 39, height: 39, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { color: '#111216', fontSize: 12, fontWeight: '800', flexShrink: 1 },
  popular: { color: '#FFFFFF', backgroundColor: '#17181C', overflow: 'hidden', borderRadius: 5, paddingHorizontal: 4, paddingVertical: 2, fontSize: 7, fontWeight: '700' },
  perks: { color: '#838892', fontSize: 9, marginTop: 3 },
  price: { color: '#101217', fontSize: 13, fontWeight: '900', marginTop: 3 },
  soldOutText: { color: '#777D88', fontSize: 10, fontWeight: '700' },
});
