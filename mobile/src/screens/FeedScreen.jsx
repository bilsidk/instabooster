import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';
import PostCard from '../components/PostCard';
import CoinsDisplay from '../components/CoinsDisplay';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { colors, spacing, borderRadius } from '../theme';

export default function FeedScreen({ navigation }) {
  const { user, refreshUser } = useAuth();
  const { t } = useI18n();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const data = await api.getTasks(filter);
      setTasks(data);
    } catch {}
  }, [filter]);

  useFocusEffect(useCallback(() => { loadTasks(); }, [loadTasks]));

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadTasks(), refreshUser().catch(() => {})]);
    setRefreshing(false);
  };

  const filters = [
    { key: 'follow', label: t('feed.follow') },
    { key: 'like', label: t('feed.like') },
    { key: 'comment', label: t('feed.comment') },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('feed.title')}</Text>
        <CoinsDisplay coins={user?.coins} />
      </View>

      <View style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterActive]}
            onPress={() => setFilter(filter === f.key ? null : f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* The "Create campaign" / "My campaigns" shortcuts lived here and jumped to the Grow
          tab. Removed to match SubsBooster's split: one tab for EARNING, one for SPENDING.
          Both destinations are one tap away in Grow, and duplicating them here blurred what
          each tab is for — this screen is the earning surface. */}

      <FlatList
        data={tasks}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <PostCard task={item} onPress={() => navigation.navigate('PostDetail', { task: item })} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.link} />}
        ListEmptyComponent={<Text style={styles.empty}>{t('feed.empty')}</Text>}
        contentContainerStyle={tasks.length === 0 && { flex: 1, justifyContent: 'center' }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  filterRow: {
    flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.sm,
    paddingVertical: spacing.md, borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  filterChip: {
    paddingHorizontal: 20, paddingVertical: 8, borderRadius: borderRadius.full,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  filterActive: { borderColor: colors.primary, backgroundColor: colors.primaryGlow },
  filterText: { color: colors.textSecondary, fontSize: 13, fontWeight: '500' },
  filterTextActive: { color: colors.primary },
  empty: { color: colors.textSecondary, textAlign: 'center', fontSize: 15, lineHeight: 22 },
});