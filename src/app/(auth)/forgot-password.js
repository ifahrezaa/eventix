import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { validators } from '../../utils/validators';
import { colors } from '../../theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState({ email: false });

  const handleSend = () => {
    setTouched({ email: true });
    if (validators.email(email)) {
      Alert.alert('Email tidak valid', validators.email(email));
      return;
    }
    Alert.alert('Belum tersedia', 'Mode demo belum terhubung ke layanan pengiriman email. Reset password belum dapat dilakukan.');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lupa Password?</Text>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        error={touched.email}
      />
      <Button title="Kirim Link Reset" onPress={handleSend} style={styles.btn} />
      <Button
        title="Kembali ke Login"
        onPress={() => router.push('/login')}
        style={styles.link}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: colors.bg },
  title: { fontSize: 24, marginBottom: 20, color: '#FFF' },
  input: { borderWidth: 1, borderColor: '#DDD', padding: 12, borderRadius: 6, marginBottom: 12, color: '#FFF' },
  btn: { backgroundColor: colors.primary, padding: 12, borderRadius: 6, alignItems: 'center', marginTop: 10 },
  link: { marginTop: 10, color: colors.accent, alignSelf: 'center' },
});
