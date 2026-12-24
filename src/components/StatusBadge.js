import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const MAP = {
  paid: { label: 'Berhasil', color: colors.success },
  pending: { label: 'Menunggu', color: colors.warning },
  failed: { label: 'Gagal', color: colors.danger },
};

export default function StatusBadge({ status }) {
  const s = MAP[status] || MAP.pending;
  return (
    <View style={[styles.badge, { borderColor: s.color }]}>
      <Text style={[styles.text, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  text: { fontSize: 11, fontWeight: '700' },
});
