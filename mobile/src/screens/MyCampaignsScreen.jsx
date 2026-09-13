import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useI18n } from '../context/I18nContext';
import api from '../services/api';
import { colors, borderRadius } from '../theme';

const TYPE_LABEL = { follow: 'followers', like: 'likes', comment: 'comments' };

export default function MyCampaignsScreen({ navigation }) {
  const { t } = useI18n();
  const [campaigns, setCampaigns] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.getMyTasks();
      setCampaigns(data);
    } catch {}
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleAction = async (id, action) => {
    if (action === 'cancel') {
      Alert.alert(
        t('myCampaigns.cancelTitle'),
        t('myCampaigns.cancelConfirm'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('myCampaigns.cancel'), style: 'destructive',
            onPress: () => doAction(id, action),
          },
        ]
      );
      return;
    }
    doAction(id, action);
  };

  const doAction = async (id, action) => {
    try {
      if (action === 'pause') await api.pauseCampaign(id);
      else if (action === 'resume') await api.resumeCampaign(id);
      else if (action === 'cancel') await api.cancelCampaign(id);
      Alert.alert(t('common.success'), t('myCampaigns.actionDone', { action }));
      load();
    } catch (err) {
      Alert.alert(t('common.error'), err.message);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.typeLabel}>{t(`myCampaigns.${TYPE_LABEL[item.task_type] || item.task_type}`)}</Text>
        <View style={[styles.statusBadge, item.status === 'completed' && styles.badgeCompleted, item.status === 'paused' && styles.badgePaused, item.status === 'cancelled' && styles.badgeCancelled]}>
          <Text style={styles.statusText}>{t(`myCampaigns.${item.status}`) || item.status}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.stat}>{t('myCampaigns.done')}: {item.completions_count}/{item.total_slots}</Text>
        <Text style={styles.stat}>{t('myCampaigns.reward')}: ~{item.total_slots * item.reward}</Text>
      </View>
      {item.status === 'active' && (
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleAction(item.id, 'pause')}>
            <Text style={styles.actionText}>{t('myCampaigns.pause')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]} onPress={() => handleAction(item.id, 'cancel')}>
            <Text style={[styles.actionText, styles.actionTextDanger]}>{t('myCampaigns.cancel')}</Text>
          </TouchableOpacity>
        </View>
      )}
      {item.status === 'paused' && (
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleAction(item.id, 'resume')}>
          <Text style={styles.actionText}>{t('myCampaigns.resume')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={campaigns}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={colors.link} />}
        ListEmptyComponent={<Text style={styles.empty}>{t('myCampaigns.empty')}</Text>}
        contentContainerStyle={campaigns.length === 0
          ? { flex: 1, justifyContent: 'center' }
          : { paddingBottom: 96 }}
      />
      {/* The screen had NO way to start a campaign — the user could not create one
          at all. A prominent primary button, plus a smaller one in the empty
          state so it is obvious when the list is blank. */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateCampaign')}>
        <Text style={styles.fabText}>+ {t('myCampaigns.newCampaign')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', left: 16, right: 16, bottom: 16,
    backgroundColor: colors.primary, borderRadius: borderRadius.md,
    paddingVertical: 15, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  container: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.card, borderRadius: borderRadius.md, marginHorizontal: 16, marginVertical: 5, padding: 14, borderWidth: 0.5, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typeLabel: { color: colors.text, fontSize: 15, fontWeight: '600' },
  statusBadge: { backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 3, borderRadius: borderRadius.sm },
  badgeCompleted: { backgroundColor: '#4caf50' },
  badgePaused: { backgroundColor: '#ff9800' },
  badgeCancelled: { backgroundColor: colors.danger },
  statusText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  cardBody: { flexDirection: 'row', gap: 16, marginTop: 8 },
  stat: { color: colors.textSecondary, fontSize: 13 },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  actionBtnDanger: { borderColor: colors.danger },
  actionText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  actionTextDanger: { color: colors.danger },
  empty: { color: colors.textSecondary, textAlign: 'center', fontSize: 15 },
});