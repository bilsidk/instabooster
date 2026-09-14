import React from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { useI18n } from '../context/I18nContext';
import { colors, borderRadius } from '../theme';

/**
 * The task intro screen. Since verification became auto-pay-on-green, this screen
 * no longer verifies anything: it explains the task and opens the in-app WebView,
 * which watches the action and pays the moment every step is green.
 *
 * Gone with that: the manual Verify button, the countdown, and the "wait Ns"
 * slow-down alert. The server also waives the completion delay when a receipt is
 * present, so the timer had no effect on the real path anyway — it was pure
 * friction.
 */
export default function PostDetailScreen({ route, navigation }) {
  const { task } = route.params;
  const { t } = useI18n();

  const steps = {
    follow:  t('postDetail.followSteps'),
    like:    t('postDetail.likeSteps'),
    comment: t('postDetail.commentSteps'),
    like_comment: [t('postDetail.likeSteps'), t('postDetail.commentSteps')].join(String.fromCharCode(10)),
    full:         [t('postDetail.followSteps'), t('postDetail.likeSteps'), t('postDetail.commentSteps')].join(String.fromCharCode(10)),
  };

  const openTask = () => {
    // Follow campaigns can target a chosen account (task.target_handle) rather
    // than the owner's own. Fall back to the owner's handle, then the media link.
    const followHandle = task.target_handle || task.owner_username;
    const url = task.task_type === 'follow'
      ? `https://instagram.com/${followHandle}`
      : (task.instagram_media_permalink || `https://instagram.com/${task.owner_username}`);
    // The WebView owns verification now: it watches the action and auto-submits,
    // so nothing needs to come back to this screen.
    navigation.navigate('ActionWebView', {
      url,
      taskType: task.task_type,
      task,
    });
  };

  return (
    <ScrollView style={styles.container}>
      {task.instagram_media_thumbnail ? (
        <Image source={{ uri: task.instagram_media_thumbnail }} style={styles.image} />
      ) : null}

      <View style={styles.section}>
        <Text style={styles.username}>@{task.owner_username}</Text>
        <Text style={styles.reward}>{t('postDetail.reward')}: +{task.reward} coins</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('postDetail.howToComplete')}</Text>
        <Text style={styles.steps}>{steps[task.task_type] || ''}</Text>
      </View>

      <TouchableOpacity style={styles.openBtn} onPress={openTask}>
        <Text style={styles.openBtnText}>{t('postDetail.openInstagram')}</Text>
      </TouchableOpacity>
      <Text style={styles.hint}>{t('postDetail.autoPayHint')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  image: { width: '100%', height: 300 },
  section: { padding: 16, borderBottomWidth: 0.5, borderBottomColor: colors.border },
  username: { color: colors.text, fontSize: 18, fontWeight: '700' },
  reward: { color: colors.primary, fontSize: 15, fontWeight: '600', marginTop: 4 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  steps: { color: colors.textSecondary, fontSize: 14, lineHeight: 22 },
  openBtn: {
    backgroundColor: colors.primary, margin: 16, paddingVertical: 15,
    borderRadius: borderRadius.md, alignItems: 'center',
  },
  openBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 13, textAlign: 'center', marginHorizontal: 24 },
});
