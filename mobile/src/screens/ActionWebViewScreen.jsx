/**
 * The WebView that replaced the Meta API.
 *
 * The user performs the action on real Instagram, inside their own logged-in
 * session. Injected JS (services/webviewReceipt.js) watches fetch/XHR and reports
 * ONLY the request URL and HTTP status of the follow/like/comment call. No
 * credentials, no cookies, no DOM, no response bodies ever leave the page.
 *
 * This screen does not verify anything itself. It hands an observation back to
 * PostDetailScreen, which posts it to the server as a receipt. The server decides.
 */
import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, BackHandler,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';
import { useI18n } from '../context/I18nContext';
import { colors } from '../theme';
import { buildInjectedJS, parseMessage, buildReceipt } from '../services/webviewReceipt';

export default function ActionWebViewScreen({ route, navigation }) {
  const { url, taskType, onResult } = route.params;
  const { t } = useI18n();

  const [loading, setLoading] = useState(true);
  const [observed, setObserved] = useState(null);

  // A ref as well as state: the hardware-back handler and the unmount path both
  // read this, and neither can see a state update that has not re-rendered yet.
  const observedRef = useRef(null);
  const deliveredRef = useRef(false);

  const injected = buildInjectedJS(taskType);

  /**
   * Deliver exactly once, whichever way the screen closes — the Done button,
   * hardware back, or a swipe. Delivering twice would post two receipts for one
   * action; delivering zero times silently loses a real observation.
   */
  const deliver = useCallback(() => {
    if (deliveredRef.current) return;
    deliveredRef.current = true;
    if (onResult) onResult(buildReceipt(observedRef.current));
  }, [onResult]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        deliver();
        navigation.goBack();
        return true;
      });
      return () => sub.remove();
    }, [deliver, navigation])
  );

  const handleMessage = (event) => {
    const obs = parseMessage(event.nativeEvent.data);
    if (!obs) return; // inconclusive — keep watching, never downgrade a good one

    // A later failure must not overwrite an earlier success: Instagram fires
    // several requests per interaction and some routinely 4xx without meaning
    // the action failed.
    if (observedRef.current && observedRef.current.ok && !obs.ok) return;

    observedRef.current = obs;
    setObserved(obs);
  };

  const finish = () => {
    deliver();
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: url }}
        injectedJavaScript={injected}
        onMessage={handleMessage}
        onLoadEnd={() => setLoading(false)}
        // Instagram serves a different (and far more automatable) page to desktop
        // user agents; the mobile web app is what a phone should get.
        userAgent="Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        domStorageEnabled
        javaScriptEnabled
        startInLoadingState
        style={styles.web}
      />

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}

      <View style={styles.bar}>
        <Text style={[styles.statusText, observed?.ok && styles.statusOk]} numberOfLines={1}>
          {observed?.ok
            ? t('webview.detected')
            : t('webview.waiting')}
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={finish}>
          <Text style={styles.doneText}>{t('webview.done')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  web: { flex: 1 },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.background,
  },
  bar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  statusText: { flex: 1, color: colors.textSecondary, fontSize: 13 },
  statusOk: { color: colors.success, fontWeight: '600' },
  doneBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8,
  },
  doneText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
