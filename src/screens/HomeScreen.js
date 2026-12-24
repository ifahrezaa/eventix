import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Dimensions,
  StatusBar,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_W = (width - 48 - 12) / 2;

const TOP_EVENTS = [
  {
    id: '1',
    title: 'Jon Bovie Forever Virtual Concert',
    date: '17 / 8 / 2025',
    time: '5.00 PM - 8.00 PM',
    image: 'https://picsum.photos/seed/concert1/400/220',
    tag: 'Online',
    organizer: 'Live Nation',
    location: 'Virtual Event',
    about: 'Jon Bovie returns for an unforgettable virtual concert experience, streaming live from New York. Enjoy stunning performances and exclusive backstage content.',
  },
  {
    id: '2',
    title: 'International Music Festival',
    date: '17 / 8 / 2025',
    time: '5.00 PM - 10.00 PM',
    image: 'https://picsum.photos/seed/festival2/400/220',
    tag: 'Live',
    organizer: 'Global Beats',
    location: 'Central Park, New York',
    about: 'The biggest international music festival of the year featuring artists from 20+ countries. An unforgettable night of world music.',
  },
];

const LOCAL_EVENTS = [
  {
    id: '3',
    title: 'SEWON-Calling Mini Concert',
    date: '14 / 11 / 2025',
    time: '4.00 PM - 7.00 PM',
    image: 'https://picsum.photos/seed/local1/300/200',
    tag: 'Live',
    organizer: 'Sewon Music',
    location: 'Sewon Hall, Yogyakarta',
    about: 'A intimate mini concert experience featuring local talents from Yogyakarta. Perfect for music lovers who enjoy close-up performances.',
  },
  {
    id: '4',
    title: 'Sleman - Jazz Festival 2025',
    date: '01 / 12 / 2025',
    time: '3.30 PM - 10.00 PM',
    image: 'https://picsum.photos/seed/jazz2/300/200',
    tag: 'Jazz',
    organizer: 'Wahana Music',
    location: 'Kridosono Hall, Sleman, Yogyakarta',
    about: 'Wahana Music presents the Sleman-Jazz Festival! A series of virtual concerts that take the concept of Javanese local culture with a fusion of modern jazz.',
  },
  {
    id: '5',
    title: 'Home Beat Sessions Vol.3',
    date: '12 / 12 / 2025',
    time: '7.00 PM - 11.00 PM',
    image: 'https://picsum.photos/seed/home3/300/200',
    tag: 'Pop',
    organizer: 'Beat House',
    location: 'Studio 5, Jakarta',
    about: 'Home Beat Sessions is back for its third volume, featuring the hottest pop artists in Indonesia for one amazing night.',
  },
  {
    id: '6',
    title: 'Rock Nite Jakarta',
    date: '20 / 12 / 2025',
    time: '8.00 PM - 12.00 AM',
    image: 'https://picsum.photos/seed/rock4/300/200',
    tag: 'Rock',
    organizer: 'Hard Rock Cafe JKT',
    location: 'Hard Rock Cafe, Jakarta',
    about: 'The most electrifying rock night in Jakarta, featuring top local and international rock bands. Headbanging guaranteed.',
  },
];

const NAV_ITEMS = [
  { icon: '⌂', label: 'Home', key: 'home' },
  { icon: '◉', label: 'Explore', key: 'explore' },
  { icon: '✉', label: 'Inbox', key: 'inbox' },
  { icon: '⊡', label: 'Saved', key: 'saved' },
];

function TopEventCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.topCard} onPress={() => onPress(item)} activeOpacity={0.88}>
      <Image source={{ uri: item.image }} style={styles.topCardImg} resizeMode="cover" />
      <View style={styles.topCardOverlay} />
      <View style={styles.topCardInfo}>
        <View style={styles.tagBadge}>
          <Text style={styles.tagText}>{item.tag}</Text>
        </View>
        <Text style={styles.topCardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaIcon}>📅</Text>
          <Text style={styles.metaText}>{item.date}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaIcon}>⏰</Text>
          <Text style={styles.metaText}>{item.time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function LocalEventCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.localCard} onPress={() => onPress(item)} activeOpacity={0.88}>
      <Image source={{ uri: item.image }} style={styles.localCardImg} resizeMode="cover" />
      <View style={styles.localCardOverlay} />
      <View style={styles.localCardInfo}>
        <Text style={styles.localCardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.metaRowSm}>
          <Text style={styles.metaIconSm}>📅</Text>
          <Text style={styles.metaTextSm}>{item.date}</Text>
        </View>
        <View style={styles.metaRowSm}>
          <Text style={styles.metaIconSm}>⏰</Text>
          <Text style={styles.metaTextSm}>{item.time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ onEventPress }) {
  const [activeNav, setActiveNav] = useState('home');
  const [search, setSearch] = useState('');

  const allEvents = [...TOP_EVENTS, ...LOCAL_EVENTS];
  const filtered = search
    ? allEvents.filter(e => e.title.toLowerCase().includes(search.toLowerCase()))
    : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F0A1E" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.menuBtn}>
            <View style={styles.menuLines}>
              <View style={styles.menuLine} />
              <View style={[styles.menuLine, { width: 16 }]} />
              <View style={styles.menuLine} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.avatarBtn}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>A</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <View style={styles.greetWrap}>
          <Text style={styles.hiText}>Hi, Aditya!</Text>
          <Text style={styles.discoverText}>Discover Fantastic{'\n'}Concert & Event</Text>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIconText}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search For an Event, Artist, Venue, or City"
              placeholderTextColor="#6B5A8E"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Search results */}
        {filtered ? (
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={styles.sectionTitle}>Results ({filtered.length})</Text>
            <View style={{ height: 12 }} />
            {filtered.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.searchResultRow}
                onPress={() => onEventPress(item)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: item.image }} style={styles.resultImg} resizeMode="cover" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.resultDate}>{item.date} · {item.time}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <>
            {/* Top Global Events */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Top Global Events</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hScroll}
            >
              {TOP_EVENTS.map(item => (
                <TopEventCard key={item.id} item={item} onPress={onEventPress} />
              ))}
            </ScrollView>

            {/* Local Events */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Local Events</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.grid}>
              {LOCAL_EVENTS.map(item => (
                <LocalEventCard key={item.id} item={item} onPress={onEventPress} />
              ))}
            </View>
          </>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {NAV_ITEMS.map(nav => (
          <TouchableOpacity
            key={nav.key}
            style={styles.navItem}
            onPress={() => setActiveNav(nav.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.navIcon, activeNav === nav.key && styles.navIconActive]}>
              {nav.icon}
            </Text>
            <Text style={[styles.navLabel, activeNav === nav.key && styles.navLabelActive]}>
              {nav.label}
            </Text>
            {activeNav === nav.key && <View style={styles.navDot} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0A1E' },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 16 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 4,
  },
  menuBtn: { padding: 4 },
  menuLines: { gap: 5 },
  menuLine: { width: 22, height: 2, backgroundColor: '#FFFFFF', borderRadius: 1 },
  avatarBtn: {},
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#A78BFA',
  },
  avatarText: { color: '#FFF', fontWeight: '700', fontSize: 15 },

  greetWrap: { paddingHorizontal: 20, marginTop: 20, marginBottom: 20 },
  hiText: { fontSize: 15, color: '#A78BFA', marginBottom: 6, fontWeight: '500' },
  discoverText: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', lineHeight: 34 },

  searchRow: { paddingHorizontal: 20, marginBottom: 24 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1240',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#2D1B6E',
  },
  searchIconText: { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 13, color: '#FFFFFF' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  seeAll: { fontSize: 13, color: '#A78BFA', fontWeight: '500' },

  hScroll: { paddingLeft: 20, paddingRight: 8, gap: 12 },

  topCard: {
    width: CARD_W + 60,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1E1240',
    marginBottom: 20,
  },
  topCardImg: { width: '100%', height: 160 },
  topCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,10,30,0.4)',
  },
  topCardInfo: { padding: 12 },
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#7C3AED',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 6,
  },
  tagText: { fontSize: 10, color: '#FFF', fontWeight: '600', letterSpacing: 0.5 },
  topCardTitle: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginBottom: 6, lineHeight: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  metaIcon: { fontSize: 10 },
  metaText: { fontSize: 11, color: '#A78BFA' },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 8,
  },
  localCard: {
    width: CARD_W,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#1E1240',
  },
  localCardImg: { width: '100%', height: 110 },
  localCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,10,30,0.3)',
  },
  localCardInfo: { padding: 10 },
  localCardTitle: { fontSize: 12, fontWeight: '700', color: '#FFFFFF', marginBottom: 5, lineHeight: 16 },
  metaRowSm: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 1 },
  metaIconSm: { fontSize: 9 },
  metaTextSm: { fontSize: 10, color: '#A78BFA' },

  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1E1240',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  resultImg: { width: 60, height: 60, borderRadius: 10 },
  resultTitle: { fontSize: 13, fontWeight: '700', color: '#FFF', marginBottom: 4 },
  resultDate: { fontSize: 11, color: '#A78BFA' },

  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#150D30',
    flexDirection: 'row',
    paddingBottom: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2D1B6E',
  },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navIcon: { fontSize: 20, color: '#4A3870' },
  navIconActive: { color: '#8B5CF6' },
  navLabel: { fontSize: 10, color: '#4A3870', fontWeight: '500' },
  navLabelActive: { color: '#8B5CF6', fontWeight: '600' },
  navDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8B5CF6',
    marginTop: 2,
  },
});
