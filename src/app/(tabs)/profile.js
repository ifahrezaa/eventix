import React, { useState } from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../../components/Button';
import KubaiIcon from '../../components/KubaiIcon';
import TextField from '../../components/TextField';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme';
import { validators } from '../../utils/validators';

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [touched, setTouched] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const error = validators.name(name);

  const save = async () => {
    setTouched(true);
    if (error) return;
    await updateProfile({ name: name.trim() });
    setEditing(false);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError('');
    try {
      await logout();
      router.replace('/login');
    } catch {
      setLogoutError('Gagal keluar. Silakan coba lagi.');
      setLoggingOut(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <Text style={styles.title}>Profil</Text>

      <View style={styles.hero}>
        {user.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>

      {editing ? (
        <View style={styles.editBox}>
          <TextField
            label="Nama lengkap"
            value={name}
            onChangeText={setName}
            onBlur={() => setTouched(true)}
            error={error}
            touched={touched}
            autoCapitalize="words"
          />
          <View style={styles.editRow}>
            <Button title="Batal" variant="outline" onPress={() => { setName(user.name); setEditing(false); }} style={styles.half} />
            <Button title="Simpan" onPress={save} style={styles.half} />
          </View>
        </View>
      ) : (
        <View style={styles.menu}>
          <MenuRow icon="pencil" label="Edit profil" onPress={() => setEditing(true)} />
          <MenuRow icon="receipt" label="Riwayat transaksi" onPress={() => router.push('/history')} />
          {logoutError ? <Text style={styles.logoutError}>{logoutError}</Text> : null}
          <MenuRow icon="log-out" label={loggingOut ? 'Sedang keluar...' : 'Keluar'} danger onPress={handleLogout} disabled={loggingOut} />
        </View>
      )}
    </ScrollView>
  );
}

function MenuRow({ icon, label, onPress, danger, disabled }) {
  const color = danger ? colors.danger : colors.text;
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={disabled} activeOpacity={0.8}>
      <KubaiIcon name={icon} size={22} />
      <Text style={[styles.rowText, { color }]}>{label}</Text>
      <Text style={{ color: colors.muted, fontSize: 18 }}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 110 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 20 },
  hero: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: colors.accent },
  avatarFallback: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.text, fontSize: 32, fontWeight: '800' },
  name: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 12 },
  email: { color: colors.accent, fontSize: 13, marginTop: 2 },
  menu: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { flex: 1, fontSize: 14, fontWeight: '600' },
  logoutError: { color: colors.danger, fontSize: 13, paddingHorizontal: 16, paddingTop: 12 },
  editBox: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16 },
  editRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  half: { flex: 1 },
});
