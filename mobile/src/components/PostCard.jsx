import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useI18n } from '../context/I18nContext';
import { colors, borderRadius } from '../theme';

export default function PostCard({ task, onPress }) {
  const { t } = useI18n();
  const typeLabel = {
    follow: t('feed.follow'),
    like: t('feed.like'),
    comment: t('feed.comment'),
    like_comment: t('createCampaign.likeComment'),
    full: t('createCampaign.full'),
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {task.instagram_media_thumbnail ? (
        <Image source={{ uri: task.instagram_media_thumbnail }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={styles.placeholderIcon}>📷</Text>
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.topRow}>
          {/* Avatar beside the name, same pattern as SubsBooster's TaskCard: the image
              when we have one, otherwise a coloured circle with the first initial — never
              a blank gap, since Instagram CDN URLs expire and come back empty. */}
          {task.owner_profile_pic ? (
            <Image source={{ uri: task.owner_profile_pic }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarText}>
                {(task.owner_username || '?')[0].toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={styles.username} numberOfLines={1}>@{task.owner_username}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{typeLabel[task.task_type] || task.task_type}</Text>
          </View>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.reward}>+{task.reward} coins</Text>
          {/* Remaining slots are deliberately NOT shown to earners — SubsBooster made this
              call and it applies identically here: campaign capacity is the owner's
              business, and a visible "2 left" turns the feed into a race. Owners still see
              it in My Campaigns. */}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card, borderRadius: borderRadius.lg,
    marginHorizontal: 16, marginVertical: 5,
    borderWidth: 0.5, borderColor: colors.border,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 220, backgroundColor: colors.surface },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderIcon: { fontSize: 36, opacity: 0.3 },
  body: { padding: 12, gap: 8 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface },
  avatarFallback: { justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primary },
  avatarText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  // flex:1 so a long handle truncates instead of pushing the badge off the card.
  username: { color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 },
  badge: {
    backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reward: { color: colors.text, fontSize: 14, fontWeight: '700' },
});