import React, { useEffect, useState } from 'react';
import { Animated, Image, Platform, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EventCard from '../../components/EventCard';
import KubaiIcon from '../../components/KubaiIcon';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventsContext';
import { CATEGORIES, PROMOS } from '../../data/events';
import { colors, formatRupiah } from '../../theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const { events } = useEvents();
  const featured = events.find((event) => event.group === 'global') ?? events[0];
  const nearby = events.filter((event) => event.group === 'local');
  const insets = useSafeAreaInsets();
  const [intro] = useState(() => [0, 1, 2].map(() => new Animated.Value(0)));
  useEffect(() => {
    const animation = Animated.stagger(110, intro.map((value) => Animated.timing(value, { toValue: 1, duration: 430, useNativeDriver: Platform.OS !== 'web' })));
    animation.start();
    return () => animation.stop();
  }, [intro]);
  const enter = (value) => ({ opacity: value, transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] });
  return <View style={styles.container}>
    <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + 18 }]}>
      <Animated.View style={enter(intro[0])}>
        <View style={styles.topRow}>
          <View style={styles.mark}><KubaiIcon name="music" size={30} /></View>
          <TouchableOpacity style={styles.location} onPress={() => router.push('/search')}><KubaiIcon name="map-pin" size={16} /><Text style={styles.locationText}>Temukan event  ⌄</Text></TouchableOpacity>
          <TouchableOpacity style={styles.avatar} onPress={() => router.push('/profile')} accessibilityLabel="Buka profil"><Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() ?? 'G'}</Text></TouchableOpacity>
        </View>
        <Text style={styles.eyebrow}><Text style={styles.liveDot}>● </Text> EVENT PILIHAN UNTUKMU</Text>
        <Text style={styles.headline}>Temukan malam{ '\n'}<Text style={styles.headlineAccent}>terbaikmu.</Text></Text>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.statValue}>{events.length}</Text><Text style={styles.statLabel}>Event seru</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={styles.statValue}>Live</Text><Text style={styles.statLabel}>Musik & hiburan</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={styles.statValue}>{events.length ? formatRupiah(Math.min(...events.map((e) => e.tiers[0].price))) : '—'}</Text><Text style={styles.statLabel}>Mulai dari</Text></View>
        </View>
      </Animated.View>

      <Animated.View style={enter(intro[1])}>
        {featured && <TouchableOpacity style={styles.featured} onPress={() => router.push(`/event/${featured.id}`)} activeOpacity={0.9}>
          <Image source={{ uri: featured.image }} style={styles.featuredImage} resizeMode="cover" />
          <View style={styles.featuredShade} />
          <View style={styles.featuredTop}><Text style={styles.liveBadge}>●  LIVE · PILIHAN</Text><Text style={styles.dateBadge}>{featured.isoDate.slice(8)} / {featured.isoDate.slice(5, 7)}</Text></View>
          <View style={styles.featuredBottom}>
            <Text style={styles.featuredCategory}>{featured.tag.toUpperCase()} · {featured.location.toUpperCase()}</Text>
            <Text style={styles.featuredTitle}>{featured.title}</Text>
            <View style={styles.featuredFooter}><Text style={styles.featuredMeta}>{featured.date} · {featured.time}</Text><View style={styles.arrow}><Text style={styles.arrowText}>↗</Text></View></View>
          </View>
        </TouchableOpacity>}
      </Animated.View>

      <Animated.View style={enter(intro[2])}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((category, index) => <TouchableOpacity key={category} style={[styles.chip, index === 0 && styles.chipActive]} onPress={() => router.push('/search')}><Text style={[styles.chipText, index === 0 && styles.chipTextActive]}>{category}</Text></TouchableOpacity>)}
        </ScrollView>
        <View style={styles.sectionHead}><View><Text style={styles.sectionTitle}>Dekat denganmu</Text><Text style={styles.sectionSub}>Pengalaman seru berikutnya</Text></View><TouchableOpacity onPress={() => router.push('/search')}><Text style={styles.seeAll}>Lihat semua  ↗</Text></TouchableOpacity></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.eventRail}>
          {nearby.map((event) => <EventCard key={event.id} item={event} size="wide" onPress={(item) => router.push(`/event/${item.id}`)} />)}
        </ScrollView>
        <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Untuk malam ini</Text></View>
        {PROMOS.map((promo) => <View key={promo.id} style={styles.promo}><View style={styles.promoAccent} /><View style={styles.promoBody}><Text style={styles.promoLabel}>KHUSUS GIGTIX</Text><Text style={styles.promoTitle}>{promo.title}</Text><Text style={styles.promoSub}>{promo.subtitle}</Text></View><Text style={styles.promoArrow}>↗</Text></View>)}
      </Animated.View>
    </ScrollView>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg }, content: { paddingBottom: 112 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, marginBottom: 34 },
  mark: { width: 46 },
  location: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#242222', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 }, locationText: { color: '#D9D3CF', fontSize: 12 },
  avatar: { width: 37, height: 37, borderRadius: 19, backgroundColor: '#5A332A', borderWidth: 1, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: colors.text, fontWeight: '800' },
  eyebrow: { color: '#C8BDB8', letterSpacing: 2, fontSize: 10, fontWeight: '700', marginHorizontal: 22, marginBottom: 12 }, liveDot: { color: colors.primary },
  headline: { color: colors.text, fontSize: 38, lineHeight: 42, fontWeight: '700', marginHorizontal: 22, letterSpacing: -1.5 }, headlineAccent: { color: colors.primary, fontStyle: 'italic', fontWeight: '400' },
  stats: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 22, marginTop: 24, marginBottom: 24, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  stat: { flex: 1 }, statValue: { color: colors.text, fontSize: 13, fontWeight: '800' }, statLabel: { color: colors.muted, fontSize: 10, marginTop: 3 }, statDivider: { height: 26, width: 1, backgroundColor: colors.border, marginRight: 12 },
  featured: { marginHorizontal: 22, height: 310, borderRadius: 20, overflow: 'hidden', backgroundColor: '#54291F', justifyContent: 'space-between' }, featuredImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' }, featuredShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(14,10,9,0.48)' },
  featuredTop: { flexDirection: 'row', justifyContent: 'space-between', padding: 14 }, liveBadge: { color: colors.text, backgroundColor: colors.primary, borderRadius: 12, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 }, dateBadge: { color: colors.text, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 10, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 7, fontSize: 11, fontWeight: '800' },
  featuredBottom: { padding: 16, backgroundColor: 'rgba(0,0,0,0.62)' }, featuredCategory: { color: '#FFAA8D', fontSize: 10, letterSpacing: 1.2, fontWeight: '800', marginBottom: 6 }, featuredTitle: { color: colors.text, fontSize: 26, lineHeight: 29, fontWeight: '800', maxWidth: 260 }, featuredFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }, featuredMeta: { color: '#E9DEDA', fontSize: 11 }, arrow: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' }, arrowText: { color: colors.bg, fontSize: 24, lineHeight: 28 },
  chips: { paddingHorizontal: 22, gap: 8, paddingTop: 22, paddingBottom: 10 }, chip: { backgroundColor: '#242323', borderColor: '#3B3836', borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 }, chipActive: { backgroundColor: colors.text, borderColor: colors.text }, chipText: { color: '#DDD5D1', fontSize: 11, fontWeight: '700' }, chipTextActive: { color: colors.bg },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, marginTop: 20, marginBottom: 14 }, sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '800' }, sectionSub: { color: colors.muted, fontSize: 11, marginTop: 3 }, seeAll: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  eventRail: { paddingHorizontal: 22, gap: 11 }, promo: { marginHorizontal: 22, marginBottom: 10, backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', overflow: 'hidden', alignItems: 'center' }, promoAccent: { width: 5, alignSelf: 'stretch', backgroundColor: colors.primary }, promoBody: { flex: 1, padding: 14 }, promoLabel: { color: colors.primaryLight, fontSize: 9, fontWeight: '800', letterSpacing: 1 }, promoTitle: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 4 }, promoSub: { color: colors.muted, fontSize: 11, marginTop: 2 }, promoArrow: { color: colors.text, fontSize: 20, paddingRight: 16 },
});
