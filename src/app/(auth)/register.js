import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../../components/Button';
import GoogleButton from '../../components/GoogleButton';
import TextField from '../../components/TextField';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme';
import { validators } from '../../utils/validators';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const errors = {
    name: validators.name(values.name), email: validators.email(values.email), phone: validators.phone(values.phone),
    password: validators.password(values.password), confirm: validators.confirm(values.confirm, values),
  };
  const change = (key, value) => { setValues((old) => ({ ...old, [key]: value })); setMessage(''); };
  const blur = (key) => setTouched((old) => ({ ...old, [key]: true }));

  const submit = async () => {
    setTouched({ name: true, email: true, phone: true, password: true, confirm: true });
    setMessage('');
    if (Object.values(errors).some(Boolean) || submitting) return;
    setSubmitting(true);
    try {
      await register(values);
      router.replace({ pathname: '/login', params: { registered: '1', email: values.email.trim() } });
    } catch (error) {
      setMessage(error.message || 'Tidak dapat membuat akun. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Buat akun GigTix</Text>
      <Text style={styles.subtitle}>Daftar untuk memesan tiket event favoritmu.</Text>
      <View style={styles.card}>
        <TextField label="Nama lengkap" placeholder="Nama sesuai identitas" value={values.name} onChangeText={(value) => change('name', value)} onBlur={() => blur('name')} error={errors.name} touched={touched.name} autoCapitalize="words" autoComplete="name" />
        <TextField label="Email" placeholder="nama@email.com" value={values.email} onChangeText={(value) => change('email', value)} onBlur={() => blur('email')} error={errors.email} touched={touched.email} keyboardType="email-address" autoComplete="email" />
        <TextField label="Nomor telepon" placeholder="08xxxxxxxxxx" value={values.phone} onChangeText={(value) => change('phone', value)} onBlur={() => blur('phone')} error={errors.phone} touched={touched.phone} keyboardType="phone-pad" autoComplete="tel" />
        <TextField label="Password" placeholder="Minimal 8 karakter dan angka" value={values.password} onChangeText={(value) => change('password', value)} onBlur={() => blur('password')} error={errors.password} touched={touched.password} secureTextEntry autoComplete="new-password" />
        <TextField label="Ulangi password" placeholder="Masukkan lagi password" value={values.confirm} onChangeText={(value) => change('confirm', value)} onBlur={() => blur('confirm')} error={errors.confirm} touched={touched.confirm} secureTextEntry autoComplete="new-password" />
        {message ? <Text style={styles.error}>{message}</Text> : null}
        <Button title="Daftar" loading={submitting} onPress={submit} />
        <Text style={styles.or}>atau</Text><GoogleButton />
      </View>
      <View style={styles.bottom}><Text style={styles.subtitle}>Sudah punya akun? </Text><TouchableOpacity onPress={() => router.push('/login')}><Text style={styles.link}>Masuk</Text></TouchableOpacity></View>
    </ScrollView>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg }, content: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingVertical: 48 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginBottom: 8 }, subtitle: { color: colors.accent, fontSize: 14, lineHeight: 21 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, padding: 20, marginTop: 28 },
  error: { color: colors.danger, marginBottom: 14, fontSize: 13 }, or: { color: colors.muted, textAlign: 'center', marginVertical: 16 },
  bottom: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 }, link: { color: colors.accent, fontWeight: '700', fontSize: 14 },
});
