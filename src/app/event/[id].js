import React, { useState } from 'react';
import { Image, Platform, ScrollView, Share, StatusBar, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import KubaiIcon from '../../components/KubaiIcon';
import { useBooking } from '../../context/BookingContext';
import { useEvents } from '../../context/EventsContext';
import { formatRupiah } from '../../theme';

const ui = { page: '#EFF3F9', ink: '#101217', muted: '#777D88', coral: '#F05B3F', border: '#E6EAF0' };
const tabs = ['About', 'Lineup', 'Venue', 'Reviews'];
const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

function dateLabels(isoDate, fallback) {
  const date = new Date(isoDate + 'T12:00:00');
  if (Number.isNaN(date.getTime())) return [fallback, 'Event day'];
  return [
    new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' }).format(date),
    new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date),
  ];
}

function InfoCard({ icon, tint, title, subtitle }) {
  return <View style={styles.infoCard}>
    <View style={[styles.infoIcon, { backgroundColor: tint }]}><KubaiIcon name={icon} size={19} /></View>
    <Text style={styles.infoTitle} numberOfLines={1}>{title}</Text>
    <Text style={styles.infoSub} numberOfLines={1}>{subtitle}</Text>
  </View>;
}

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { getEvent } = useEvents();
  const event = getEvent(id);
  const booking = useBooking();
  const [activeTab, setActiveTab] = useState('About');
  const [favorite, setFavorite] = useState(false);
  const [notice, setNotice] = useState('');
  if (!event) return <View style={styles.empty}><Text>Event tidak ditemukan.</Text></View>;

  const [day, weekday] = dateLabels(event.isoDate, event.date);
  const titleWords = event.title.split(' ');
  const accentCount = /\d{4}$/.test(event.title) ? 2 : 1;
  const titleStart = titleWords.slice(0, -accentCount).join(' ');
  const titleEnd = titleWords.slice(-accentCount).join(' ');
  const goBack = () => router.canGoBack() ? router.back() : router.replace('/');
  const share = async () => {
    const message = event.title + ' · ' + event.date + ' · ' + event.location;
    try {
      if (Platform.OS === 'web') {
        if (globalThis.navigator?.share) await globalThis.navigator.share({ title: event.title, text: message });
        else if (globalThis.navigator?.clipboard) {
          await globalThis.navigator.clipboard.writeText(globalThis.location.href);
          setNotice('Link event disalin');
        }
      } else await Share.share({ message });
    } catch { setNotice('Tidak dapat membagikan event'); }
  };

  return <View style={styles.page}><StatusBar barStyle="dark-content" backgroundColor={ui.page} /><View style={styles.screen}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.hero, { height: Math.min(440, Math.max(300, (Math.min(width, 500) - 24) * 1.1)), marginTop: insets.top + 8 }]}>
        <Image source={{ uri: event.image }} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroShade} />
        <LinearGradient colors={['transparent', 'rgba(5,5,7,0.84)']} style={styles.heroBottomShade} />
        <View style={styles.heroActions}>
          <TouchableOpacity style={styles.heroCircle} onPress={goBack} accessibilityRole="button" accessibilityLabel="Kembali"><Text style={styles.backGlyph}>‹</Text></TouchableOpacity>
          <View style={styles.heroRight}>
            <TouchableOpacity style={styles.heroCircle} onPress={share} accessibilityRole="button" accessibilityLabel="Bagikan event"><Text style={styles.shareGlyph}>↗</Text></TouchableOpacity>
            <TouchableOpacity style={styles.heartCircle} onPress={() => setFavorite(!favorite)} accessibilityRole="button" accessibilityLabel={favorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}><Text style={styles.heartGlyph}>{favorite ? '♥' : '♡'}</Text></TouchableOpacity>
          </View>
        </View>
        <View style={styles.heroCopy}>
          <View style={styles.pills}><Text style={styles.matchPill}>✦  96% match</Text><View style={styles.genrePill}><KubaiIcon name="music" size={14} /><Text style={styles.genreText}>{event.tag} Festival</Text></View></View>
          <Text style={styles.heroTitle}>{titleStart}{titleStart ? '\n' : ''}<Text style={styles.heroAccent}>{titleEnd}</Text></Text>
          <Text style={styles.rating}>★ 4.9</Text>
        </View>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      </View>
      <View style={styles.tabs}>
        {tabs.map((tab) => <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && styles.tabActive]} onPress={() => setActiveTab(tab)} accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }}><Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text></TouchableOpacity>)}
      </View>
      {activeTab === 'About' && <View style={styles.body}>
        <View style={styles.infoRow}>
          <InfoCard icon="calendar" tint="#FCE9E4" title={day} subtitle={weekday} />
          <InfoCard icon="clock" tint="#EBE6FC" title={event.time.split('-')[0].trim()} subtitle="Showtime" />
          <InfoCard icon="map-pin" tint="#E3EFFD" title={event.location.split(',')[0]} subtitle={event.location.split(',').slice(1).join(',').trim() || 'Venue'} />
        </View>
        <LinearGradient colors={['#FFEBDD', '#ECE6FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.aura}><View style={styles.auraDot}><Text style={styles.auraStar}>✦</Text></View><View style={styles.auraBody}><Text style={styles.auraTitle}>Why this event fits you</Text><Text style={styles.auraText}>Live music, a great atmosphere, and a lineup worth seeing.</Text></View></LinearGradient>
        <Text style={styles.sectionTitle}>About the event</Text><Text style={styles.description}>{event.about}</Text>
      </View>}
      {activeTab === 'Lineup' && <View style={styles.body}><Text style={styles.sectionTitle}>Lineup</Text>{event.lineup.map((artist, index) => <View key={artist + index} style={styles.listCard}><View style={styles.artistCircle}><Text style={styles.artistInitial}>{artist.charAt(0)}</Text></View><View><Text style={styles.listTitle}>{artist}</Text><Text style={styles.listSub}>Artist {index + 1}</Text></View></View>)}</View>}
      {activeTab === 'Venue' && <View style={styles.body}><Text style={styles.sectionTitle}>Venue</Text><View style={styles.listCard}><KubaiIcon name="map-pin" size={28} /><View style={styles.listBody}><Text style={styles.listTitle}>{event.location}</Text><Text style={styles.listSub}>Lokasi acara</Text></View></View></View>}
      {activeTab === 'Reviews' && <View style={styles.body}><Text style={styles.sectionTitle}>Reviews</Text><View style={styles.listCard}><Text style={styles.reviewStar}>★</Text><View style={styles.listBody}><Text style={styles.listTitle}>4.9 / 5</Text><Text style={styles.listSub}>Ulasan pengunjung akan tampil di sini.</Text></View></View></View>}
    </ScrollView>
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <View style={styles.footerInfo}><Text style={styles.footerHint}>Starting from</Text><Text style={styles.footerPrice} numberOfLines={1}>{formatRupiah(event.tiers[0].price)}<Text style={styles.footerPer}> / person</Text></Text></View>
      <TouchableOpacity style={styles.ctaWrap} onPress={() => { booking.start(event); router.push('/booking/tickets'); }} accessibilityRole="button"><LinearGradient colors={['#F78A35', '#EE4962']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.cta}><Text style={styles.ctaText}>Pilih tiket</Text><View style={styles.ctaArrow}><Text style={styles.ctaArrowText}>→</Text></View></LinearGradient></TouchableOpacity>
    </View>
  </View></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ui.page, alignItems: 'center' },
  screen: { flex: 1, width: '100%', maxWidth: 500, backgroundColor: ui.page },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: ui.page },
  scrollContent: { paddingBottom: 105 },
  hero: { marginHorizontal: 12, borderRadius: 29, overflow: 'hidden', backgroundColor: '#462A20' },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,12,9,0.16)' },
  heroBottomShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 190, backgroundColor: 'rgba(5,5,7,0.65)' },
  heroActions: { position: 'absolute', left: 14, right: 14, top: 14, flexDirection: 'row', justifyContent: 'space-between' },
  heroRight: { flexDirection: 'row', gap: 8 },
  heroCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(29,28,29,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  heartCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  backGlyph: { color: '#FFFFFF', fontSize: 29, lineHeight: 33, marginTop: -3 },
  shareGlyph: { color: '#FFFFFF', fontSize: 19, fontWeight: '700' },
  heartGlyph: { color: '#EB4962', fontSize: 27, lineHeight: 31 },
  heroCopy: { position: 'absolute', left: 17, right: 17, bottom: 18 },
  pills: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 },
  matchPill: { color: ui.ink, backgroundColor: '#FFFFFF', overflow: 'hidden', borderRadius: 13, paddingHorizontal: 9, paddingVertical: 5, fontSize: 9, fontWeight: '800' },
  genrePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(49,42,43,0.72)', borderRadius: 13, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)', paddingHorizontal: 7, paddingVertical: 3 },
  genreText: { color: '#FFFFFF', fontSize: 9, fontWeight: '600' },
  heroTitle: { color: '#FFFFFF', fontSize: 32, lineHeight: 34, fontWeight: '900', letterSpacing: -1.4, maxWidth: '84%' },
  heroAccent: { fontFamily: serif, fontStyle: 'italic', fontWeight: '400', letterSpacing: -1.1 },
  rating: { position: 'absolute', right: 0, bottom: 0, color: '#FFF5E7', backgroundColor: 'rgba(42,41,43,0.8)', overflow: 'hidden', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6, fontSize: 10, fontWeight: '700' },
  notice: { position: 'absolute', top: 62, right: 14, backgroundColor: '#FFFFFF', color: ui.ink, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, fontSize: 11 },
  tabs: { flexDirection: 'row', marginHorizontal: 24, marginTop: 13, backgroundColor: ui.ink, borderRadius: 26, padding: 5, gap: 2 },
  tab: { flex: 1, height: 32, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: '#FFFFFF' },
  tabText: { color: '#9EA1A9', fontSize: 10, fontWeight: '600' },
  tabTextActive: { color: ui.ink, fontWeight: '800' },
  body: { paddingHorizontal: 23, paddingTop: 14 },
  infoRow: { flexDirection: 'row', gap: 7 },
  infoCard: { flex: 1, minWidth: 0, minHeight: 101, borderRadius: 18, backgroundColor: '#FFFFFF', padding: 11, shadowColor: '#A7B4C3', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  infoIcon: { width: 27, height: 27, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginBottom: 9 },
  infoTitle: { color: ui.ink, fontSize: 12, fontWeight: '800' },
  infoSub: { color: ui.muted, fontSize: 9, marginTop: 3 },
  aura: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2E9F7', borderWidth: 1, borderColor: '#FFFFFF', borderRadius: 19, padding: 14, gap: 10, marginTop: 10 },
  auraDot: { width: 29, height: 29, borderRadius: 15, backgroundColor: '#EF654E', alignItems: 'center', justifyContent: 'center' },
  auraStar: { color: '#FFFFFF', fontSize: 18 },
  auraBody: { flex: 1 }, auraTitle: { color: ui.ink, fontSize: 11, fontWeight: '800' }, auraText: { color: '#616270', fontSize: 10, lineHeight: 14, marginTop: 3 },
  sectionTitle: { color: ui.ink, fontSize: 19, fontWeight: '800', marginTop: 24, marginBottom: 12 },
  description: { color: '#59606C', fontSize: 13, lineHeight: 21 },
  listCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 13, borderRadius: 16, gap: 12, marginBottom: 8 },
  artistCircle: { width: 39, height: 39, borderRadius: 20, backgroundColor: '#F6D6CC', alignItems: 'center', justifyContent: 'center' },
  artistInitial: { color: ui.coral, fontSize: 17, fontWeight: '800' },
  listBody: { flex: 1 }, listTitle: { color: ui.ink, fontSize: 13, fontWeight: '700' }, listSub: { color: ui.muted, fontSize: 10, marginTop: 3 },
  reviewStar: { color: '#FFB73D', fontSize: 26 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 23, paddingTop: 12, gap: 8, shadowColor: '#8D9CB2', shadowOpacity: 0.13, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 9 },
  footerInfo: { flex: 1, minWidth: 0 }, footerHint: { color: ui.muted, fontSize: 9 }, footerPrice: { color: ui.ink, fontSize: 17, fontWeight: '900' }, footerPer: { color: ui.muted, fontSize: 10, fontWeight: '400' },
  ctaWrap: { borderRadius: 24, shadowColor: '#EE4765', shadowOpacity: 0.28, shadowRadius: 10, elevation: 4 },
  cta: { height: 43, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 24, paddingLeft: 16, paddingRight: 5 },
  ctaText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' }, ctaArrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }, ctaArrowText: { color: ui.ink, fontSize: 21, lineHeight: 25 },
});
