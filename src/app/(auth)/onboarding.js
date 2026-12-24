import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../../components/Button';
import { colors } from '../../theme';

export default function OnboardingScreen() {
  return <View style={styles.container}>
    <View style={styles.logo}><Text style={styles.logoText}>G</Text></View>
    <Text style={styles.title}>GigTix</Text>
    <Text style={styles.subtitle}>Temukan konser favoritmu dan pesan tiketnya dalam beberapa langkah.</Text>
    <View style={styles.actions}>
      <Button title="Buat akun" onPress={() => router.push('/register')} />
      <Button title="Sudah punya akun? Masuk" variant="outline" onPress={() => router.push('/login')} style={styles.secondary} />
    </View>
  </View>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 28, justifyContent: 'center', alignItems: 'center' },
  logo: { width: 100, height: 100, borderRadius: 30, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 28 },
  logoText: { color: colors.text, fontSize: 56, fontWeight: '900' }, title: { color: colors.text, fontSize: 38, fontWeight: '900', marginBottom: 12 },
  subtitle: { color: colors.accent, fontSize: 16, textAlign: 'center', lineHeight: 24, maxWidth: 340 },
  actions: { width: '100%', maxWidth: 380, marginTop: 48 }, secondary: { marginTop: 12 },
});
