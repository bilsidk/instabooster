import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import LanguagePicker from '../components/LanguagePicker';
import api from '../services/api';
import { colors, borderRadius, spacing } from '../theme';
import CoinsDisplay from '../components/CoinsDisplay';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { t } = useI18n();

  const handleDisconnect = () => {
    Alert.alert(t('profile.disconnect'), t('profile.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'), style: 'destructive',
        onPress: async () => { try { await api.disconnectInstagram(); } catch {} signOut(); },
      },
    ]);
  };

  const handleSignOut = () => {
    Alert.alert(t('auth.signOut'), '', [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('auth.signOut'), style: 'destructive', onPress: signOut },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(t('profile.deleteTitle'), t('profile.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'), style: 'destructive',
        onPress: async () => { try { await api.deleteAccount(); signOut(); } catch {} },
      },
    ]);
  };

  const stats = [
    { label: t('profile.tasks'), value: user?.tasks_completed || 0 },
    { label: t('profile.campaigns'), value: user?.campaigns_created || 0 },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.instagram_username || 'U')[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.username}>@{user?.instagram_username || 'user'}</Text>
        <CoinsDisplay coins={user?.coins} size="large" />
      </View>

      <View style={styles.statsRow}>
        {stats.map(s => (
          <View key={s.label} style={styles.statBox}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={() => navigation.navigate('MyCampaigns')}>
          <Text style={styles.menuText}>{t('profile.myCampaigns')}</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {(user?.role === 'owner' || __DEV__) && (
        <View style={styles.section}>
          {/* The admin panel stays OWNER-only even in dev — it grants coins and
              bans accounts, and a dev build pointed at production is still
              production. Only the read-only debug screen relaxes to __DEV__. */}
          {user?.role === 'owner' && (
            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Admin')}>
              <Text style={styles.menuText}>{t('profile.adminPanel')}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          )}
          {/* Owner-only diagnostic. Deliberately NOT translated: it is a developer
              tool whose output is raw endpoint URLs, and adding it to 15 locale
              files would imply it is a user-facing feature. */}
          <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={() => navigation.navigate('WebViewDebug')}>
            <Text style={styles.menuText}>WebView debug</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.section}>
        <LanguagePicker />
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.menuItem} onPress={handleDisconnect}>
          <Text style={[styles.menuText, styles.dangerText]}>{t('profile.disconnect')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleSignOut}>
          <Text style={[styles.menuText, styles.dangerText]}>{t('auth.signOut')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.deleteSection}>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>{t('profile.deleteAccount')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { alignItems: 'center', paddingTop: 32, paddingBottom: 16 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  username: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  statsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: 32, paddingVertical: 16,
    marginHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  statBox: { alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 20, fontWeight: '700' },
  statLabel: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  section: {
    marginTop: 16, marginHorizontal: 16, backgroundColor: colors.card,
    borderRadius: borderRadius.md, borderWidth: 0.5, borderColor: colors.border, overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  menuText: { color: colors.text, fontSize: 15, fontWeight: '500' },
  chevron: { color: colors.textSecondary, fontSize: 22, fontWeight: '300' },
  dangerText: { color: colors.danger },
  deleteSection: { marginTop: 32, marginHorizontal: 16 },
  deleteBtn: {
    borderWidth: 1, borderColor: colors.danger, borderRadius: borderRadius.md,
    paddingVertical: 14, alignItems: 'center',
  },
  deleteBtnText: { color: colors.danger, fontSize: 15, fontWeight: '600' },
});
