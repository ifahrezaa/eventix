import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Button from '../../components/Button';
import GoogleButton from '../../components/GoogleButton';
import TextField from '../../components/TextField';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme';
import { validators } from '../../utils/validators';

export default function LoginScreen() {
  const { registered, email: registeredEmail } = useLocalSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState(typeof registeredEmail === 'string' ? registeredEmail : '');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const errors = { email: validators.email(email), password: password ? '' : 'Password wajib diisi' };

  const submit = async () => {
    setTouched({ email: true, password: true });
    setMessage('');
    if (errors.email || errors.password || submitting) return;
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      // Stack.Protected moves to the home screen when the session becomes active.
    } catch (error) {
      setMessage(error.message || 'Tidak dapat masuk. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.brand}><Text style={styles.brandText}>G</Text></View>
      <Text style={styles.title}>Selamat datang kembali</Text>
      <Text style={styles.subtitle}>Masuk untuk menemukan event dan tiketmu.</Text>
      <View style={styles.card}>
        {registered === '1' ? <Text style={styles.success}>Akun berhasil dibuat. Silakan masuk.</Text> : null}
        <TextField label="Email" placeholder="nama@email.com" value={email} onChangeText={(value) => { setEmail(value); setMessage(''); }} onBlur={() => setTouched((old) => ({ ...old, email: true }))} error={errors.email} touched={touched.email} keyboardType="email-address" autoComplete="email" />
        <TextField label="Password" placeholder="Masukkan password" value={password} onChangeText={(value) => { setPassword(value); setMessage(''); }} onBlur={() => setTouched((old) => ({ ...old, password: true }))} error={errors.password} touched={touched.password} secureTextEntry autoComplete="current-password" />
        <TouchableOpacity onPress={() => router.push('/forgot-password')} style={styles.forgot}><Text style={styles.link}>Lupa password?</Text></TouchableOpacity>
        {message ? <Text style={styles.error}>{message}</Text> : null}
        <Button title="Masuk" loading={submitting} onPress={submit} />
        <Text style={styles.or}>atau</Text>
        <GoogleButton />
        <TouchableOpacity style={styles.adminDemo} onPress={() => { setEmail('admin@gigtix.demo'); setPassword('Admin12345'); setTouched({}); setMessage(''); }}>
          <Text style={styles.adminDemoTitle}>Coba panel admin demo</Text>
          <Text style={styles.adminDemoText}>Ketuk untuk mengisi akun admin, lalu tekan Masuk.</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.adminDemo} onPress={() => { setEmail('petugas@gigtix.demo'); setPassword('Petugas12345'); setTouched({}); setMessage(''); }}>
          <Text style={styles.adminDemoTitle}>Coba akun petugas demo</Text>
          <Text style={styles.adminDemoText}>Ketuk untuk mengisi akun petugas pemindai QR, lalu tekan Masuk.</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.bottom}><Text style={styles.subtitle}>Belum punya akun? </Text><TouchableOpacity onPress={() => router.push('/register')}><Text style={styles.link}>Daftar sekarang</Text></TouchableOpacity></View>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg }, content: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingVertical: 48 },
  brand: { width: 60, height: 60, borderRadius: 18, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 28 }, brandText: { color: colors.text, fontSize: 32, fontWeight: '900' },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginBottom: 8 }, subtitle: { color: colors.accent, fontSize: 14, lineHeight: 21 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, padding: 20, marginTop: 28 },
  forgot: { alignSelf: 'flex-end', marginBottom: 20 }, link: { color: colors.accent, fontWeight: '700', fontSize: 14 },
  error: { color: colors.danger, marginBottom: 14, fontSize: 13 }, or: { color: colors.muted, textAlign: 'center', marginVertical: 16 },
  success: { color: colors.success, marginBottom: 16, fontSize: 14, fontWeight: '600' },
  bottom: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  adminDemo: { marginTop: 20, padding: 13, borderRadius: 12, backgroundColor: '#33231E', borderWidth: 1, borderColor: '#75402C' },
  adminDemoTitle: { color: colors.primaryLight, fontSize: 13, fontWeight: '800' },
  adminDemoText: { color: colors.muted, fontSize: 11, marginTop: 4 },
});
