import React, { useEffect, useState } from 'react';
import { Animated, Keyboard, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import KubaiIcon from './KubaiIcon';
import { colors } from '../theme';

const LABELS = { index: 'Home', search: 'Explore', tickets: 'Tickets', profile: 'Profile' };

function Item({ route, focused, onPress }) {
  const [scale] = useState(() => new Animated.Value(focused ? 1 : 0.9));
  useEffect(() => {
    Animated.spring(scale, { toValue: focused ? 1 : 0.9, friction: 8, tension: 170, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [focused, scale]);
  return <TouchableOpacity
    accessibilityRole="tab"
    accessibilityLabel={LABELS[route.name]}
    accessibilityState={{ selected: focused }}
    onPress={onPress}
    activeOpacity={0.8}
    style={[styles.item, focused && styles.active]}
  >
    <Animated.View style={[styles.itemInner, { transform: [{ scale }] }]}>
      <KubaiIcon name={{ index: 'home', search: 'search', tickets: 'ticket', profile: 'user' }[route.name]} size={22} muted={!focused} />
      {focused && <Text style={styles.activeLabel}>{LABELS[route.name]}</Text>}
    </Animated.View>
  </TouchableOpacity>;
}

export default function FloatingTabBar({ state }) {
  const insets = useSafeAreaInsets();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  if (keyboardOpen) return null;
  return <View pointerEvents="box-none" style={[styles.outer, { bottom: Math.max(insets.bottom, 12) + 8 }]}>
    <View style={styles.bar}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const onPress = () => {
          if (!focused) router.navigate(route.name === 'index' ? '/' : `/${route.name}`);
        };
        return <Item key={route.key} route={route} focused={focused} onPress={onPress} />;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  outer: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', padding: 6, gap: 3, borderRadius: 32, backgroundColor: '#1D1D1F', borderWidth: 1, borderColor: '#3C3939', shadowColor: '#000000', shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 9 }, elevation: 16 },
  item: { width: 48, height: 42, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  active: { width: 88, backgroundColor: '#4B2922', borderWidth: 1, borderColor: colors.primary },
  itemInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  activeLabel: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
});
