import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, Linking } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import LanguagePicker from '../components/LanguagePicker';
import api from '../services/api';
import { colors, borderRadius, spacing } from '../theme';
import CoinsDisplay from '../components/CoinsDisplay';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { t } = useI18n();

  const handleReport = () => {
    // Opens the user's mail app to our safety contact. Backs the Play child-safety
    // attestation that users can report concerns in-app.
    const subject = encodeURIComponent('InstaBooster — Safety report');
    const body = encodeURIComponent('Describe the account, campaign, or content you are reporting:');
    Linking.openURL(`mailto:support@subsbooster.com?subject=${subject}&body=${body}`)
      .catch(() => Alert.alert(t('common.error'), 'support@subsbooster.com'));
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

      {/* OWNER ONLY, every build. Both the admin panel and the WebView debug
          diagnostic are for the operator, never a normal user — gating on role
          alone means a mispackaged dev build cannot leak them either. */}
      {user?.role === 'owner' && (
        <View style={styles.section}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Admin')}>
            <Text style={styles.menuText}>{t('profile.adminPanel')}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          {/* Diagnostic that reads raw Instagram endpoints — used to re-capture the
              operation names when Instagram renames one. Not translated on purpose. */}
          <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={() => navigation.navigate('WebViewDebug')}>
            <Text style={styles.menuText}>WebView debug</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.section}>
        <LanguagePicker />
      </View>

      {/* Report a safety concern — sends an email to our safety contact. Required
          to truthfully attest in-app reporting on Play's child-safety form. */}
      <View style={styles.section}>
        <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleReport}>
          <Text style={styles.menuText}>{t('profile.report')}</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out is the primary action here; Delete Account is a quieter,
          secondary link below it. "Disconnect Instagram" was removed — with
          passwordless accounts there is no Instagram connection to sever. */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
        <Text style={styles.signOutText}>{t('auth.signOut')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteLink} onPress={handleDelete}>
        <Text style={styles.deleteLinkText}>{t('profile.deleteAccount')}</Text>
      </TouchableOpacity>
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
  signOutBtn: { marginHorizontal: 16, marginTop: 8, paddingVertical: 15, borderRadius: 12, alignItems: 'center', backgroundColor: colors.primary },
  signOutText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  deleteLink: { alignItems: 'center', paddingVertical: 18 },
  deleteLinkText: { color: colors.textSecondary, fontSize: 13, textDecorationLine: 'underline' },
  deleteBtnText: { color: colors.danger, fontSize: 15, fontWeight: '600' },
});
