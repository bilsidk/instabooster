/**
 * Silent retention re-check, mounted once behind the app.
 *
 * On mount (i.e. app open) it asks the server for a small batch of the user's own
 * completions to re-verify, loads each target in an OFF-SCREEN WebView, reads
 * whether the action is still in place, and reports back. The server reclaims
 * coins only after a confirmed 'gone' streak.
 *
 * Off-screen, not truly headless — RN has no headless WebView — but 1x1 and
 * behind everything, so the user never sees it. It processes one item at a time
 * to keep memory and network light.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import api from '../services/api';
import { urlForItem, buildRetentionJS, parseRetention } from '../services/retentionCheck';

export default function RetentionChecker() {
  const [item, setItem] = useState(null);
  const queue = useRef([]);
  const results = useRef([]);
  const doneRef = useRef(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { items } = await api.retentionDue();
        if (cancelled || !items || !items.length) return;
        // Only items we can actually load.
        queue.current = items.filter((i) => urlForItem(i));
        next();
      } catch (_) { /* silent: re-check is best-effort */ }
    })();
    return () => { cancelled = true; if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

  const next = () => {
    if (!queue.current.length) return finish();
    const it = queue.current.shift();
    doneRef.current = false;
    setItem(it);
    // Safety: if a page never reports (blocked, offline), move on after 15s and
    // record nothing for it — it stays due and is retried next open.
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => { if (!doneRef.current) next(); }, 15000);
  };

  const finish = async () => {
    setItem(null);
    if (!results.current.length) return;
    try { await api.retentionReport(results.current); } catch (_) {}
    results.current = [];
  };

  const onMessage = (e) => {
    const r = parseRetention(e.nativeEvent.data);
    if (!r || doneRef.current) return;
    doneRef.current = true;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    results.current.push({ completion_id: r.completion_id, state: r.state });
    next();
  };

  if (!item) return null;

  return (
    <View style={styles.hidden} pointerEvents="none">
      <WebView
        source={{ uri: urlForItem(item) }}
        injectedJavaScript={buildRetentionJS(item)}
        onMessage={onMessage}
        cacheEnabled={false}
        cacheMode="LOAD_NO_CACHE"
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        domStorageEnabled
        javaScriptEnabled
        userAgent="Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // 1x1 and off the visible area — present in the tree, invisible to the user.
  hidden: { position: 'absolute', width: 1, height: 1, left: -10, top: -10, opacity: 0 },
});
