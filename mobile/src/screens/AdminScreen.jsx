import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
  ScrollView, Switch, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useI18n } from '../context/I18nContext';
import api from '../services/api';
import { colors, borderRadius } from '../theme';

export default function AdminScreen() {
  const { t } = useI18n();
  const [settings, setSettings]   = useState(null);
  const [stats, setStats]         = useState(null);
  const [mode, setMode]           = useState('live');
  const [degradedReason, setDegradedReason] = useState('');
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);

  // Grant coins
  const [grantUsername, setGrantUsername] = useState('');
  const [grantAmount, setGrantAmount]     = useState('');
  const [granting, setGranting]           = useState(false);

  // Promote / demote
  const [promoteUsername, setPromoteUsername] = useState('');
  const [demoteUsername, setDemoteUsername]   = useState('');

  // Ban / unban
  const [banUsername, setBanUsername]     = useState('');
  const [banReason, setBanReason]         = useState('');
  const [unbanUsername, setUnbanUsername] = useState('');

  // User search
  const [searchUsername, setSearchUsername] = useState('');
  const [searchResults, setSearchResults]   = useState(null);
  const [searching, setSearching]           = useState(false);

  useFocusEffect(useCallback(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await api.getAdminStatus();
        setSettings(data.settings || {});
        setStats(data.stats || {});
        setMode(data.api_mode || 'live');
        setDegradedReason(data.degraded_reason || '');
      } catch (err) {
        Alert.alert(t('common.error'), err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []));

  const updateSetting = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.updateAdminSettings(settings);
      setSettings(res.settings);
      Alert.alert(t('common.success'), t('admin.saved'));
    } catch (err) {
      Alert.alert(t('common.error'), err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleModeToggle = async (val) => {
    const newMode = val ? 'live' : 'degraded';
    try {
      await api.setAdminMode(newMode, null);
      setMode(newMode);
    } catch (err) {
      Alert.alert(t('common.error'), err.message);
    }
  };

  const handleGrantCoins = async () => {
    if (!grantUsername.trim()) return Alert.alert(t('common.error'), 'Enter Instagram username');
    const amt = parseInt(grantAmount.trim(), 10);
    if (!amt || amt <= 0) return Alert.alert(t('common.error'), 'Enter a positive amount');
    setGranting(true);
    try {
      const res = await api.grantCoins(grantUsername.trim(), amt);
      Alert.alert('✅ Done', `Granted ${res.granted} coins to @${res.username}. Balance: ${res.new_balance}`);
      setGrantUsername(''); setGrantAmount('');
    } catch (err) {
      Alert.alert(t('common.error'), err.message);
    } finally {
      setGranting(false);
    }
  };

  const handlePromote = async () => {
    const u = promoteUsername.trim();
    if (!u) return Alert.alert(t('common.error'), 'Enter Instagram username');
    try {
      await api.promoteUser(u, 'premium');
      Alert.alert('✅ Done', `@${u} is now premium`);
      setPromoteUsername('');
    } catch (err) { Alert.alert(t('common.error'), err.message); }
  };

  const handleDemote = async () => {
    const u = demoteUsername.trim();
    if (!u) return Alert.alert(t('common.error'), 'Enter Instagram username');
    try {
      await api.promoteUser(u, 'user');
      Alert.alert('✅ Done', `@${u} is now a regular user`);
      setDemoteUsername('');
    } catch (err) { Alert.alert(t('common.error'), err.message); }
  };

  const handleBan = async () => {
    const u = banUsername.trim();
    if (!u) return Alert.alert(t('common.error'), 'Enter Instagram username');
    try {
      await api.banUser(u, banReason.trim() || 'Banned by admin');
      Alert.alert('✅ Banned', `@${u} has been banned`);
      setBanUsername(''); setBanReason('');
    } catch (err) { Alert.alert(t('common.error'), err.message); }
  };

  const handleUnban = async () => {
    const u = unbanUsername.trim();
    if (!u) return Alert.alert(t('common.error'), 'Enter Instagram username');
    try {
      await api.banUser(u, '', true);
      Alert.alert('✅ Unbanned', `@${u} has been unbanned`);
      setUnbanUsername('');
    } catch (err) { Alert.alert(t('common.error'), err.message); }
  };

  const handleSearch = async () => {
    if (!searchUsername.trim()) return;
    setSearching(true);
    try {
      const res = await api.searchUsers(searchUsername.trim());
      setSearchResults(res.users || []);
    } catch (err) {
      Alert.alert(t('common.error'), err.message);
    } finally {
      setSearching(false);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.link} />;

  const fields = [
    { key: 'coins_follow',             label: 'Coins / Follow' },
    { key: 'coins_like',               label: 'Coins / Like' },
    { key: 'coins_comment',            label: 'Coins / Comment' },
    { key: 'house_margin',             label: 'House Margin' },
    { key: 'completion_delay_seconds', label: 'Completion Delay (s)' },
    { key: 'max_campaigns_per_user',   label: 'Max Campaigns / User' },
    { key: 'daily_limit_user',         label: 'Daily Limit (User)' },
    { key: 'daily_limit_premium',      label: 'Daily Limit (Premium)' },
  ];

  return (
    <ScrollView style={styles.container}>

      {/* API Mode */}
      <Text style={styles.sectionTitle}>🔌 API Mode</Text>
      <View style={styles.card}>
        <View style={styles.modeRow}>
          <View>
            <Text style={styles.label}>Instagram Verification</Text>
            <Text style={[styles.modeStatus, { color: mode === 'live' ? colors.success : colors.danger }]}>
              {mode === 'live' ? '✅ Live — API active' : '⚠️ Degraded — honor mode'}
            </Text>
            {degradedReason ? <Text style={styles.hint}>{degradedReason}</Text> : null}
          </View>
          <Switch
            value={mode === 'live'}
            onValueChange={handleModeToggle}
            trackColor={{ false: colors.danger, true: colors.success }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Live Stats */}
      {stats && (
        <>
          <Text style={styles.sectionTitle}>📊 Live Stats</Text>
          <View style={styles.card}>
            {[
              ['Total Users',          stats.users],
              ['Premium Users',        stats.premium_users,          colors.gold],
              ['Banned Users',         stats.banned_users,           colors.danger],
              ['Active Campaigns',     stats.active_tasks,           colors.primary],
              ['Verified Completions', stats.verified_completions,   colors.success],
              ['Pending Completions',  stats.pending_completions,    colors.warning],
              ['Reclaimed',            stats.reclaimed_completions,  colors.danger],
              ['Coins in Circulation', stats.total_coins_in_circulation, colors.gold],
            ].map(([label, value, color]) => (
              <View key={label} style={styles.statRow}>
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={[styles.statValue, color && { color }]}>{value}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Settings */}
      {settings && (
        <>
          <Text style={styles.sectionTitle}>⚙️ Settings</Text>
          <View style={styles.card}>
            {fields.map(f => (
              <View key={f.key} style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>{f.label}</Text>
                <TextInput
                  style={styles.fieldInput}
                  keyboardType="numeric"
                  value={String(settings[f.key] ?? '')}
                  onChangeText={v => updateSetting(f.key, Number(v))}
                  placeholderTextColor={colors.textSecondary}
                />
              </View>
            ))}
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              <Text style={styles.saveBtnText}>{saving ? 'Saving…' : t('admin.save')}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Grant Coins */}
      <Text style={styles.sectionTitle}>🪙 Grant Coins</Text>
      <View style={styles.card}>
        <TextInput style={styles.input} placeholder="Instagram username" placeholderTextColor={colors.textSecondary}
          value={grantUsername} onChangeText={setGrantUsername} autoCapitalize="none" />
        <TextInput style={[styles.input, { marginTop: 8 }]} placeholder="Amount" placeholderTextColor={colors.textSecondary}
          keyboardType="numeric" value={grantAmount} onChangeText={setGrantAmount} />
        <TouchableOpacity style={[styles.saveBtn, { marginTop: 8 }]} onPress={handleGrantCoins} disabled={granting}>
          <Text style={styles.saveBtnText}>{granting ? 'Granting…' : 'Grant Coins'}</Text>
        </TouchableOpacity>
      </View>

      {/* User Management */}
      <Text style={styles.sectionTitle}>👥 User Management</Text>
      <View style={styles.card}>
        {/* Promote */}
        <Text style={styles.subLabel}>💎 Grant Premium</Text>
        <View style={styles.rowGroup}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="@username" placeholderTextColor={colors.textSecondary}
            value={promoteUsername} onChangeText={setPromoteUsername} autoCapitalize="none" />
          <TouchableOpacity style={styles.actionBtn} onPress={handlePromote}>
            <Text style={styles.actionBtnText}>Grant</Text>
          </TouchableOpacity>
        </View>

        {/* Demote */}
        <Text style={[styles.subLabel, { marginTop: 12 }]}>⬇️ Remove Premium</Text>
        <View style={styles.rowGroup}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="@username" placeholderTextColor={colors.textSecondary}
            value={demoteUsername} onChangeText={setDemoteUsername} autoCapitalize="none" />
          <TouchableOpacity style={[styles.actionBtn, styles.actionDanger]} onPress={handleDemote}>
            <Text style={styles.actionBtnText}>Remove</Text>
          </TouchableOpacity>
        </View>

        {/* Ban */}
        <Text style={[styles.subLabel, { marginTop: 12 }]}>🚫 Ban User</Text>
        <TextInput style={styles.input} placeholder="@username" placeholderTextColor={colors.textSecondary}
          value={banUsername} onChangeText={setBanUsername} autoCapitalize="none" />
        <TextInput style={[styles.input, { marginTop: 8 }]} placeholder="Reason (optional)" placeholderTextColor={colors.textSecondary}
          value={banReason} onChangeText={setBanReason} />
        <TouchableOpacity style={[styles.saveBtn, styles.dangerBtn, { marginTop: 8 }]} onPress={handleBan}>
          <Text style={styles.saveBtnText}>Ban</Text>
        </TouchableOpacity>

        {/* Unban */}
        <Text style={[styles.subLabel, { marginTop: 12 }]}>✅ Unban User</Text>
        <View style={styles.rowGroup}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="@username" placeholderTextColor={colors.textSecondary}
            value={unbanUsername} onChangeText={setUnbanUsername} autoCapitalize="none" />
          <TouchableOpacity style={[styles.actionBtn, styles.actionSuccess]} onPress={handleUnban}>
            <Text style={styles.actionBtnText}>Unban</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* User Search */}
      <Text style={styles.sectionTitle}>🔍 Search Users</Text>
      <View style={styles.card}>
        <View style={styles.rowGroup}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="@username" placeholderTextColor={colors.textSecondary}
            value={searchUsername} onChangeText={setSearchUsername} autoCapitalize="none" />
          <TouchableOpacity style={styles.actionBtn} onPress={handleSearch} disabled={searching}>
            <Text style={styles.actionBtnText}>{searching ? '…' : 'Search'}</Text>
          </TouchableOpacity>
        </View>
        {searchResults && searchResults.map(u => (
          <View key={u.id} style={styles.userRow}>
            <Text style={styles.userUsername}>@{u.instagram_username}</Text>
            <Text style={styles.userMeta}>ID: {u.id} · {u.coins} coins · {u.role}{u.is_banned ? ' · BANNED' : ''}</Text>
            <Text style={styles.userMeta}>Trust: {u.trust_score} · Tasks: {u.tasks_completed}</Text>
          </View>
        ))}
        {searchResults && searchResults.length === 0 && (
          <Text style={styles.hint}>No users found.</Text>
        )}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  sectionTitle: { color: colors.textSecondary, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginTop: 20, marginBottom: 8 },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: 16, borderWidth: 0.5, borderColor: colors.border, marginBottom: 4 },
  modeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.text, fontSize: 14, fontWeight: '600' },
  modeStatus: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  hint: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 0.5, borderBottomColor: colors.border },
  statLabel: { color: colors.textSecondary, fontSize: 14 },
  statValue: { color: colors.text, fontSize: 14, fontWeight: '700' },
  fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: colors.border },
  fieldLabel: { color: colors.text, fontSize: 14, flex: 1 },
  fieldInput: { backgroundColor: colors.bg, borderRadius: borderRadius.sm, paddingHorizontal: 10, paddingVertical: 6, color: colors.text, fontSize: 15, fontWeight: '700', width: 70, borderWidth: 1, borderColor: colors.border, textAlign: 'center' },
  saveBtn: { backgroundColor: colors.link, paddingVertical: 12, borderRadius: borderRadius.md, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  dangerBtn: { backgroundColor: colors.danger },
  input: { backgroundColor: colors.bg, borderRadius: borderRadius.sm, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: 14, borderWidth: 1, borderColor: colors.border },
  subLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  rowGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionBtn: { backgroundColor: colors.link, paddingHorizontal: 14, paddingVertical: 10, borderRadius: borderRadius.sm },
  actionDanger: { backgroundColor: colors.danger },
  actionSuccess: { backgroundColor: colors.success },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  userRow: { marginTop: 10, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: colors.border },
  userUsername: { color: colors.text, fontSize: 14, fontWeight: '700' },
  userMeta: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
});
