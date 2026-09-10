import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, FlatList,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useI18n } from '../context/I18nContext';
import api from '../services/api';
import { colors, borderRadius } from '../theme';

export default function CreateCampaignScreen({ navigation }) {
  const { t } = useI18n();
  // Default to the flagship: exactly verifiable (checked through its comment),
  // farm-resistant, and the best value for a buyer.
  const [type, setType] = useState('like_comment');
  const [slots, setSlots] = useState('');
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [creating, setCreating] = useState(false);
  const [pricing, setPricing] = useState(null);

  useFocusEffect(useCallback(() => {
    (async () => {
      setLoadingPosts(true);
      try {
        const [postData, priceData] = await Promise.all([
          api.getMyPosts(),
          api.getPricing(),
        ]);
        setPosts(postData.posts || []);
        setPricing(priceData);
      } catch (err) {
        Alert.alert(t('common.error'), err.message);
      } finally {
        setLoadingPosts(false);
      }
    })();
  }, []));

  const slotCost = pricing ? (pricing[type]?.slot_cost ?? 0) : 0;
  const earnerReward = pricing ? (pricing[type]?.reward ?? 0) : 0;
  const totalCost = slotCost * (Number(slots) || 0);

  const handleCreate = async () => {
    const n = Number(slots);
    if (!n || n < 1) { Alert.alert(t('createCampaign.error'), t('createCampaign.noSlots')); return; }
    if (type !== 'follow' && !selectedPost) {
      Alert.alert(t('createCampaign.error'), t('createCampaign.selectPost')); return;
    }
    setCreating(true);
    try {
      const payload = {
        task_type: type,
        followers_wanted: n,
        instagram_media_id: selectedPost || undefined,
      };
      const res = await api.createTask(payload);
      Alert.alert(
        t('createCampaign.created'),
        t('createCampaign.spent', { cost: res.coins_spent })
      );
      navigation.goBack();
    } catch (err) {
      Alert.alert(t('createCampaign.error'), err.message);
    } finally {
      setCreating(false);
    }
  };

  // Ordered by VERIFIABILITY, not price. The combo types come first because they are
  // the only ones that can be proven: they verify through their comment, which names
  // the exact user and can be re-audited later. follow/like are count-delta guesses —
  // Instagram exposes no follower or liker list — so they are labelled as such and a
  // buyer is never sold more certainty than exists.
  const types = [
    { key: 'like_comment', label: t('createCampaign.likeComment'),   verified: true  },
    { key: 'full',         label: t('createCampaign.full'),          verified: true  },
    { key: 'comment',      label: t('createCampaign.getComments'),   verified: true  },
    { key: 'follow',       label: t('createCampaign.getFollowers'),  verified: false },
    { key: 'like',         label: t('createCampaign.getLikes'),      verified: false },
  ];
  const activeType = types.find(x => x.key === type);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{t('createCampaign.campaignType')}</Text>
      <View style={styles.typeRow}>
        {types.map(tp => (
          <TouchableOpacity
            key={tp.key}
            style={[styles.typeChip, type === tp.key && styles.typeActive]}
            onPress={() => setType(tp.key)}
          >
            <Text style={[styles.typeText, type === tp.key && styles.typeTextActive]}>{tp.label}</Text>
            <Text style={[styles.typeBadge, tp.verified ? styles.badgeOk : styles.badgeSoft]}>
              {tp.verified ? t('createCampaign.verified') : t('createCampaign.bestEffort')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.typeHint}>
        {activeType && activeType.verified
          ? t('createCampaign.verifiedHint')
          : t('createCampaign.bestEffortHint')}
      </Text>

      <Text style={styles.sectionTitle}>{t('createCampaign.slots')}</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="10"
        placeholderTextColor={colors.textSecondary}
        value={slots}
        onChangeText={setSlots}
      />

      {pricing && (
        <View style={styles.pricingBox}>
          <Text style={styles.pricingLine}>
            {slotCost} {t('createCampaign.coins')}{t('createCampaign.perSlot')}
            {'  '}(earner gets {earnerReward})
          </Text>
          {Number(slots) > 0 && (
            <Text style={styles.totalCost}>
              Total: <Text style={{ fontWeight: '800', color: colors.primary }}>{totalCost} coins</Text>
            </Text>
          )}
        </View>
      )}

      {type !== 'follow' && (
        <>
          <Text style={styles.sectionTitle}>{t('createCampaign.selectPost')}</Text>
          {loadingPosts ? (
            <ActivityIndicator color={colors.link} style={{ marginVertical: 20 }} />
          ) : (
            <FlatList
              data={posts}
              horizontal
              keyExtractor={item => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.postThumb, selectedPost === item.id && styles.postThumbActive]}
                  onPress={() => setSelectedPost(item.id)}
                >
                  <Text style={styles.postIcon}>📷</Text>
                  <Text style={styles.postLabel} numberOfLines={2}>{item.caption?.slice(0, 20)}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.noPosts}>{t('createCampaign.noPosts')}</Text>}
            />
          )}
        </>
      )}

      <TouchableOpacity style={styles.createBtn} onPress={handleCreate} disabled={creating || loadingPosts}>
        <Text style={styles.createBtnText}>{creating ? t('common.loading') : t('createCampaign.create')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // Types wrap onto multiple rows now that there are five of them, so the row is a
  // wrapping flex container and chips size to content instead of flex:1.
  typeChip: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', marginBottom: 8, marginRight: 8 },
  // Was a hardcoded '#e8f4fd' — a light-blue panel on a #0A0A0F dark theme. Uses the
  // theme's primary glow instead so the app does not have a white box in the middle.
  typeActive: { borderColor: colors.primary, backgroundColor: colors.primaryGlow },
  typeText: { color: colors.textSecondary, fontSize: 13, fontWeight: '500' },
  typeTextActive: { color: colors.primary },
  typeBadge: { fontSize: 9.5, fontWeight: '700', marginTop: 4, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 999, overflow: 'hidden', textTransform: 'uppercase' },
  badgeOk: { color: colors.success, backgroundColor: 'rgba(6,214,160,0.15)' },
  badgeSoft: { color: colors.textMuted, backgroundColor: 'rgba(85,85,112,0.22)' },
  typeHint: { color: colors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 2, marginBottom: 4 },
  input: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: 14, fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border },
  pricingBox: { marginTop: 8, padding: 10, backgroundColor: colors.surface, borderRadius: borderRadius.sm, borderWidth: 0.5, borderColor: colors.border },
  pricingLine: { color: colors.textSecondary, fontSize: 13 },
  totalCost: { color: colors.text, fontSize: 14, marginTop: 4 },
  postThumb: { width: 80, height: 80, borderRadius: borderRadius.md, borderWidth: 2, borderColor: colors.border, justifyContent: 'center', alignItems: 'center', marginRight: 8, backgroundColor: colors.surface },
  postThumbActive: { borderColor: colors.link },
  postIcon: { fontSize: 24 },
  postLabel: { color: colors.textSecondary, fontSize: 9, marginTop: 4, textAlign: 'center' },
  noPosts: { color: colors.textSecondary, fontSize: 13 },
  createBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: borderRadius.md, alignItems: 'center', marginTop: 24 },
  createBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
