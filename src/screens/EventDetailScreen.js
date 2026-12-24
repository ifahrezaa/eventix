import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';

const { width } = Dimensions.get('window');
const HERO_H = 280;

const TABS = ['Event Info', 'Facility', 'Review', 'Term & C.'];

export default function EventDetailScreen({ event, onBack }) {
  const [activeTab, setActiveTab] = useState('Event Info');
  const [liked, setLiked] = useState(false);
  const [ticketCount, setTicketCount] = useState(1);

  const handleBuyTicket = () => {
    Alert.alert(
      'Confirm Purchase',
      `Buy ${ticketCount} ticket(s) for "${event.title}"?\n\nTotal: Rp ${(ticketCount * 350000).toLocaleString('id-ID')}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Buy Now',
          style: 'default',
          onPress: () =>
            Alert.alert('Success! 🎉', 'Your tickets have been booked. Check your email for confirmation.'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Hero Image */}
      <View style={styles.heroWrap}>
        <Image source={{ uri: event.image }} style={styles.heroImg} resizeMode="cover" />
        <View style={styles.heroOverlay} />

        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.8}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreBtn}>
            <Text style={styles.moreIcon}>⋮</Text>
          </TouchableOpacity>
        </View>

        {/* Hero text */}
        <View style={styles.heroTextWrap}>
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Online Events</Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Online Concerts</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>{event.title}</Text>
        </View>

        {/* Heart */}
        <TouchableOpacity
          style={styles.heartBtn}
          onPress={() => setLiked(v => !v)}
          activeOpacity={0.8}
        >
          <Text style={[styles.heartIcon, liked && styles.heartIconActive]}>
            {liked ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Organizer card */}
        <View style={styles.organizerCard}>
          <View style={styles.organizerLeft}>
            <View style={styles.orgAvatar}>
              <Text style={styles.orgAvatarText}>
                {event.organizer ? event.organizer.charAt(0) : 'O'}
              </Text>
            </View>
            <View>
              <Text style={styles.orgName}>{event.organizer || 'Organiser'}</Text>
              <Text style={styles.orgRole}>Organiser</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.followBtn} activeOpacity={0.8}>
            <Text style={styles.followText}>Follow</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Content */}
        {activeTab === 'Event Info' && (
          <View style={styles.infoWrap}>
            {/* Date */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Text style={styles.infoIcon}>📅</Text>
              </View>
              <Text style={styles.infoText}>{event.date}</Text>
            </View>

            {/* Time */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Text style={styles.infoIcon}>⏰</Text>
              </View>
              <Text style={styles.infoText}>{event.time}</Text>
            </View>

            {/* Location */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Text style={styles.infoIcon}>📍</Text>
              </View>
              <Text style={styles.infoText}>{event.location || 'TBA'}</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* About */}
            <Text style={styles.aboutTitle}>About</Text>
            <Text style={styles.aboutText}>{event.about || 'More details coming soon.'}</Text>

            {/* Ticket count */}
            <View style={styles.ticketRow}>
              <Text style={styles.ticketLabel}>Tickets</Text>
              <View style={styles.counterRow}>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() => setTicketCount(v => Math.max(1, v - 1))}
                  activeOpacity={0.8}
                >
                  <Text style={styles.counterBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.counterVal}>{ticketCount}</Text>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() => setTicketCount(v => Math.min(10, v + 1))}
                  activeOpacity={0.8}
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.priceNote}>
              Rp {(350000).toLocaleString('id-ID')} / ticket
            </Text>
          </View>
        )}

        {activeTab === 'Facility' && (
          <View style={styles.infoWrap}>
            {['Free WiFi', 'Parking Available', 'Food & Beverages', 'VIP Lounge', 'Photo Booth', 'Merchandise Stand'].map(f => (
              <View key={f} style={styles.facilityRow}>
                <Text style={styles.facilityCheck}>✓</Text>
                <Text style={styles.facilityText}>{f}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'Review' && (
          <View style={styles.infoWrap}>
            {[
              { name: 'Sarah K.', rating: 5, comment: 'Amazing event! Loved every moment.' },
              { name: 'Budi S.', rating: 4, comment: 'Great lineup, venue was a bit crowded.' },
              { name: 'Maya R.', rating: 5, comment: 'Best concert I\'ve attended this year!' },
            ].map((r, i) => (
              <View key={i} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>{r.name.charAt(0)}</Text>
                  </View>
                  <View>
                    <Text style={styles.reviewName}>{r.name}</Text>
                    <Text style={styles.reviewStars}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</Text>
                  </View>
                </View>
                <Text style={styles.reviewComment}>{r.comment}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'Term & C.' && (
          <View style={styles.infoWrap}>
            <Text style={styles.aboutTitle}>Terms & Conditions</Text>
            <Text style={styles.aboutText}>
              {`1. Tickets are non-refundable after purchase.\n\n2. Valid ID required at entry.\n\n3. No outside food or drinks allowed.\n\n4. Event organizer reserves the right to refuse entry.\n\n5. Recording or photography may be restricted inside the venue.\n\n6. All sales are final. No exchanges.`}
            </Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Buy Ticket CTA */}
      <View style={styles.ctaBar}>
        <View style={styles.priceWrap}>
          <Text style={styles.priceSmall}>Total</Text>
          <Text style={styles.priceTotal}>
            Rp {(ticketCount * 350000).toLocaleString('id-ID')}
          </Text>
        </View>
        <TouchableOpacity style={styles.buyBtn} onPress={handleBuyTicket} activeOpacity={0.88}>
          <Text style={styles.buyBtnText}>Buy Ticket →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0A1E' },

  heroWrap: { width, height: HERO_H, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,10,30,0.55)',
  },

  topBar: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(15,10,30,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2D1B6E',
  },
  backIcon: { fontSize: 20, color: '#FFF' },
  moreBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(15,10,30,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2D1B6E',
  },
  moreIcon: { fontSize: 22, color: '#FFF' },

  heroTextWrap: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 60,
  },
  heroBadgeRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  heroBadge: {
    backgroundColor: 'rgba(124,58,237,0.6)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  heroBadgeText: { fontSize: 10, color: '#FFF', fontWeight: '600' },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#FFF', lineHeight: 28 },

  heartBtn: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(15,10,30,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIcon: { fontSize: 20, color: '#A78BFA' },
  heartIconActive: { color: '#EC4899' },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 16 },

  organizerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E1240',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 14,
    padding: 14,
  },
  organizerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  orgAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orgAvatarText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  orgName: { fontSize: 14, fontWeight: '700', color: '#FFF', marginBottom: 2 },
  orgRole: { fontSize: 12, color: '#A78BFA' },
  followBtn: {
    borderWidth: 1.5,
    borderColor: '#F97316',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  followText: { fontSize: 13, color: '#F97316', fontWeight: '600' },

  tabsRow: { paddingHorizontal: 20, paddingVertical: 16, gap: 8 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1E1240',
    borderWidth: 1,
    borderColor: '#2D1B6E',
  },
  tabActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  tabText: { fontSize: 13, color: '#A78BFA', fontWeight: '500' },
  tabTextActive: { color: '#FFF', fontWeight: '600' },

  infoWrap: { paddingHorizontal: 20 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1E1240',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIcon: { fontSize: 16 },
  infoText: { fontSize: 14, color: '#E2D9F3', fontWeight: '500', flex: 1 },

  divider: { height: 1, backgroundColor: '#2D1B6E', marginVertical: 16 },

  aboutTitle: { fontSize: 16, fontWeight: '700', color: '#FFF', marginBottom: 10 },
  aboutText: { fontSize: 14, color: '#A78BFA', lineHeight: 22 },

  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 6,
  },
  ticketLabel: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2D1B6E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: { fontSize: 20, color: '#A78BFA', lineHeight: 24 },
  counterVal: { fontSize: 18, fontWeight: '700', color: '#FFF', minWidth: 24, textAlign: 'center' },
  priceNote: { fontSize: 12, color: '#6B5A8E', marginBottom: 4 },

  facilityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  facilityCheck: { fontSize: 16, color: '#8B5CF6' },
  facilityText: { fontSize: 14, color: '#E2D9F3' },

  reviewCard: {
    backgroundColor: '#1E1240',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  reviewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  reviewName: { fontSize: 13, fontWeight: '700', color: '#FFF', marginBottom: 2 },
  reviewStars: { fontSize: 12, color: '#F97316' },
  reviewComment: { fontSize: 13, color: '#A78BFA', lineHeight: 19 },

  ctaBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#150D30',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#2D1B6E',
  },
  priceWrap: {},
  priceSmall: { fontSize: 11, color: '#6B5A8E', marginBottom: 2 },
  priceTotal: { fontSize: 18, fontWeight: '800', color: '#FFF' },
  buyBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buyBtnText: { fontSize: 15, fontWeight: '700', color: '#FFF' },
});
