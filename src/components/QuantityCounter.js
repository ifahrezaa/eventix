import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function QuantityCounter({ value, onChange, min = 0, max = 6 }) {
  const canSubtract = value > min;
  const canAdd = value < max;
  return <View style={styles.row}>
    <TouchableOpacity style={styles.minus} onPress={() => onChange(value - 1)} disabled={!canSubtract} accessibilityRole="button" accessibilityLabel="Kurangi tiket" accessibilityState={{ disabled: !canSubtract }}><Text style={[styles.minusText, !canSubtract && styles.disabledText]}>−</Text></TouchableOpacity>
    <Text style={styles.value}>{value}</Text>
    <TouchableOpacity style={[styles.plus, value > 0 && styles.plusActive, !canAdd && styles.plusDisabled]} onPress={() => onChange(value + 1)} disabled={!canAdd} accessibilityRole="button" accessibilityLabel="Tambah tiket" accessibilityState={{ disabled: !canAdd }}><Text style={styles.plusText}>+</Text></TouchableOpacity>
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  minus: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#F0F2F6', alignItems: 'center', justifyContent: 'center' },
  minusText: { color: '#22252B', fontSize: 18, lineHeight: 22, fontWeight: '500' },
  disabledText: { color: '#ADB2BB' },
  value: { color: '#111216', minWidth: 14, textAlign: 'center', fontSize: 12, fontWeight: '800' },
  plus: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#111216', alignItems: 'center', justifyContent: 'center' },
  plusActive: { backgroundColor: '#F05B3F' },
  plusDisabled: { backgroundColor: '#B7BBC4' },
  plusText: { color: '#FFFFFF', fontSize: 18, lineHeight: 22, fontWeight: '500' },
});
