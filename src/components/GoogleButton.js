import React, { useEffect } from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

WebBrowser.maybeCompleteAuthSession();

const IDS = {
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
};

const configured = Platform.select({
  ios: !!IDS.iosClientId,
  android: !!IDS.androidClientId,
  default: !!IDS.webClientId,
});

function Visual({ label, onPress, disabled }) {
  return (
    <TouchableOpacity style={styles.btn} onPress={onPress} disabled={disabled} activeOpacity={0.85}>
      <Text style={styles.g}>G</Text>
      <Text style={styles.text}>{label}</Text>
    </TouchableOpacity>
  );
}

function ConfiguredGoogleButton({ label, onDone }) {
  const { loginWithGoogle } = useAuth();
  const [request, response, promptAsync] = Google.useAuthRequest(IDS);

  useEffect(() => {
    if (response?.type !== 'success') return;
    (async () => {
      try {
        const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
          headers: { Authorization: `Bearer ${response.authentication.accessToken}` },
        });
        const profile = await res.json();
        await loginWithGoogle({
          id: profile.id,
          name: profile.name,
          email: profile.email,
          picture: profile.picture,
        });
        onDone?.();
      } catch {
        Alert.alert('Google Sign-In gagal', 'Silakan coba lagi.');
      }
    })();
  // Only react to new auth responses; re-running on callback identity changes would re-login in a loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  return <Visual label={label} onPress={() => promptAsync()} disabled={!request} />;
}

export default function GoogleButton({ label = 'Lanjutkan dengan Google', onDone }) {
  if (!configured) {
    return (
      <Visual
        label={label}
        onPress={() =>
          Alert.alert(
            'Google belum dikonfigurasi',
            'Isi EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID / ANDROID / WEB_CLIENT_ID di file .env, lalu restart app.'
          )
        }
      />
    );
  }
  return <ConfiguredGoogleButton label={label} onDone={onDone} />;
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
  },
  g: { color: '#EA4335', fontSize: 18, fontWeight: '800' },
  text: { color: colors.text, fontSize: 14, fontWeight: '600' },
});
