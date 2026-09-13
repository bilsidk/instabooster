/**
 * WebView interception debugger.
 *
 * WHY THIS IS A REAL SCREEN AND NOT A THROWAWAY
 * The whole verification model rests on regexes matching Instagram's endpoints,
 * and Instagram changes those without notice. When they do, receipts stop
 * matching and every user silently falls through to honour — the app keeps
 * paying, nothing errors, and there is no signal anywhere. This screen is how you
 * find out, and it is needed every time Instagram ships a change, not once.
 *
 * It shows EVERY intercepted request, not just matches, because the interesting
 * case is the request that fired and did NOT match: that is the new endpoint
 * shape the patterns need to learn.
 */
import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Share,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { colors } from '../theme';
import { buildInjectedJS, parseMessage, parseViewer, SIGNALS, patternsFor } from '../services/webviewReceipt';

const TYPES = ['follow', 'like', 'comment'];

export default function WebViewDebugScreen() {
  const [taskType, setTaskType] = useState('follow');
  const [log, setLog] = useState([]);
  const [viewer, setViewer] = useState(null);
  const [url, setUrl] = useState('https://www.instagram.com/');
  const webRef = useRef(null);

  const add = useCallback((entry) => {
    setLog((prev) => [{ ...entry, at: new Date().toLocaleTimeString() }, ...prev].slice(0, 200));
  }, []);

  const onMessage = (event) => {
    const raw = event.nativeEvent.data;

    // Viewer identification — who is logged in.
    const v = parseViewer(raw);
    if (v) {
      setViewer(v);
      add({ kind: 'VIEWER', text: `@${v.username} (via ${v.src})` });
      return;
    }

    // An action receipt. Log the RAW payload too: if parseMessage returns null we
    // still need to see what the page actually sent, which is the whole point.
    const parsed = parseMessage(raw, taskType);
    let msg;
    try { msg = JSON.parse(raw); } catch (_) { msg = null; }

    if (parsed) {
      add({ kind: parsed.ok ? 'MATCH-OK' : 'MATCH-REFUSED',
            text: `${parsed.status}  ${parsed.url}` });
    } else if (msg && msg.__ig) {
      // Matched a pattern but the status was inconclusive (429, 5xx, 0).
      add({ kind: 'INCONCLUSIVE', text: `${msg.status}  ${msg.url}` });
    } else if (msg && msg.__igHello) {
      add({ kind: 'INJECTED', text: `fetch:${msg.hasFetch} patterns:${msg.patterns} ${msg.href}` });
    } else if (msg && msg.__igMiss) {
      // Fired, did NOT match any pattern. This is the entry that teaches us the
      // new endpoint shape when Instagram changes one.
      add({ kind: 'MISS', text: `${msg.status}  ${msg.url}` });
    } else {
      add({ kind: 'RAW', text: String(raw).slice(0, 200) });
    }
  };

  const patterns = patternsFor(taskType).map((r) => r.source);

  const copyLog = () => {
    const body = [
      `taskType: ${taskType}`,
      `viewer: ${viewer ? '@' + viewer.username + ' via ' + viewer.src : 'NOT DETECTED'}`,
      `patterns: ${patterns.join('  |  ')}`,
      '',
      ...log.map((l) => `[${l.at}] ${l.kind}: ${l.text}`),
    ].join('\n');
    Share.share({ message: body }).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        {TYPES.map((t) => (
          <TouchableOpacity key={t}
            style={[styles.chip, taskType === t && styles.chipOn]}
            onPress={() => { setTaskType(t); setLog([]); }}>
            <Text style={[styles.chipText, taskType === t && styles.chipTextOn]}>{t}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.chip} onPress={copyLog}>
          <Text style={styles.chipText}>share</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.status} numberOfLines={1}>
        {viewer ? `✓ @${viewer.username} (${viewer.src})` : 'viewer: not detected yet'}
        {`  ·  ${SIGNALS[taskType] ? SIGNALS[taskType].length : 0} patterns`}
      </Text>

      <WebView
        ref={webRef}
        source={{ uri: url }}
        // BEFORE content loads, not after. injectedJavaScript runs once the page
        // has loaded — by which point Instagram has already captured its own
        // reference to window.fetch, so wrapping it then hooks nothing. This is
        // the likeliest reason two verification attempts produced no messages at
        // all, not even misses.
        injectedJavaScriptBeforeContentLoaded={buildInjectedJS(taskType, { debug: true })}
        injectedJavaScript={buildInjectedJS(taskType, { debug: true })}
        onMessage={onMessage}
        // Never serve a cached page. Android's WebView defaults to LOAD_DEFAULT,
        // which happily returns a cached response — so the post rendered with a
        // like the user had ALREADY REMOVED in the Instagram app. That is not
        // cosmetic: a stale page means the user sees the wrong state, re-taps to
        // "fix" it, and fires the opposite mutation from the one the task needs.
        cacheEnabled={false}
        cacheMode="LOAD_NO_CACHE"
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        domStorageEnabled
        javaScriptEnabled
        userAgent="Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
        style={styles.web}
      />

      <ScrollView style={styles.log} contentContainerStyle={styles.logInner}>
        {log.length === 0 && (
          <Text style={styles.empty}>
            No intercepted requests yet. Log in, then perform the action above.
          </Text>
        )}
        {log.map((l, i) => (
          <Text key={i} style={[styles.line, STYLE_FOR[l.kind]]} numberOfLines={3}>
            {l.kind}  {l.text}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const STYLE_FOR = {
  'MATCH-OK': { color: colors.success },
  'MATCH-REFUSED': { color: '#FF6B6B' },
  'INCONCLUSIVE': { color: '#FFD166' },
  'VIEWER': { color: colors.primary, fontWeight: '700' },
  'MISS': { color: '#7AA2F7' },
  'INJECTED': { color: '#9ECE6A', fontWeight: '700' },
  'RAW': { color: colors.textSecondary },
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  bar: { flexDirection: 'row', padding: 8, gap: 8, backgroundColor: colors.surface },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 13 },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  status: {
    paddingHorizontal: 12, paddingVertical: 6,
    color: colors.textSecondary, fontSize: 11, backgroundColor: colors.surface,
  },
  web: { flex: 1 },
  log: { height: 190, backgroundColor: '#0B0B10', borderTopWidth: 1, borderTopColor: colors.border },
  logInner: { padding: 8 },
  empty: { color: colors.textSecondary, fontSize: 12, fontStyle: 'italic' },
  line: { fontSize: 10, fontFamily: 'monospace', marginBottom: 3 },
});
