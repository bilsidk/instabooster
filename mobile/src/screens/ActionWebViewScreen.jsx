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
import { useFocusEffect, CommonActions } from '@react-navigation/native';
import { useI18n } from '../context/I18nContext';
import { colors } from '../theme';
import { buildInjectedJS, parseMessage, parseViewer, buildReceipt, componentsFor } from '../services/webviewReceipt';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ActionWebViewScreen({ route, navigation }) {
  const { url, taskType, task } = route.params;
  const { t } = useI18n();
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [observed, setObserved] = useState(null);
  // idle | submitting | paid | failed | handle_mismatch
  const [phase, setPhase] = useState('idle');
  const [message, setMessage] = useState('');
  const submittingRef = useRef(false);
  const handleBoundRef = useRef(false);

  // A ref as well as state: the hardware-back handler and the unmount path both
  // read this, and neither can see a state update that has not re-rendered yet.
  const observedRef = useRef(null);
  const deliveredRef = useRef(false);
  // Component actions observed so far, e.g. {'like','comment'} for a combo.
  const seenRef = useRef(new Set());

  // debug:true in DEV so a failed verification leaves evidence in logcat rather
  // than silently producing a null receipt with nothing to inspect.
  const injected = buildInjectedJS(taskType, { debug: __DEV__ });
  // Every required action observed? Drives the Done button's emphasis so the user
  // can see at a glance whether leaving now would forfeit the task.
  const allDone = componentsFor(taskType)
    .every((c) => (observed?.components || []).includes(c));
  const webRef = useRef(null);
  const bridgeProbed = useRef(false);

  /**
   * Deliver exactly once, whichever way the screen closes — the Done button,
   * hardware back, or a swipe. Delivering twice would post two receipts for one
   * action; delivering zero times silently loses a real observation.
   */
  const deliver = useCallback(() => {
    if (deliveredRef.current) return;
    deliveredRef.current = true;
    // Write onto the PREVIOUS screen's params. A callback in params is
    // non-serializable and React Navigation warns about it; this keeps the
    // navigation state plain data.
    const parent = navigation.getState()?.routes?.slice(-2)?.[0];
    if (parent) {
      navigation.dispatch({
        ...CommonActions.setParams({ receipt: buildReceipt(observedRef.current) }),
        source: parent.key,
      });
    }
  }, [navigation]);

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

  /**
   * Keep navigation inside the WebView.
   *
   * Instagram's web page actively tries to hand the user to the native app via
   * `intent://applink.instagram.com/...` (seen on device: "Can't open url:
   * intent://applink.instagram.com/benaoun.bilel?..."). If that succeeds the user
   * leaves for the Instagram app, the injected script is gone, and the action
   * becomes unobservable — exactly the honour path this screen exists to replace.
   *
   * RN's WebView happened to refuse the intent scheme on this device, but that is
   * luck, not a guarantee. Block it explicitly, and block every non-http scheme
   * for the same reason.
   */
  const onShouldStartLoadWithRequest = (req) => {
    const u = String(req.url || '');
    if (!/^https?:/i.test(u)) return false;              // intent://, fb://, market://
    if (/applink\.instagram\.com/i.test(u)) return false; // the app-handoff bounce
    return true;
  };

  const handleMessage = (event) => {
    // Logged unconditionally, BEFORE parsing. The endpoint regexes have never run
    // against a real Instagram page, and this is the only way to see what actually
    // fires when a pattern does NOT match. Remove once the patterns are proven.
    if (__DEV__) console.log('[WV-RAW]', event.nativeEvent.data);
    try {
      const probe = JSON.parse(event.nativeEvent.data);
      if (probe && probe.__igCounts) {
        console.log('[WV-COUNTS] fetch=' + probe.fetchCalls + ' xhr=' + probe.xhrCalls + ' seen=' + probe.seen);
        return;
      }
      if (probe && probe.__igProbe) {
        console.log('[WV-BRIDGE] hooked=' + probe.hooked + ' fetch=' + probe.fetchCalls + ' xhr=' + probe.xhrCalls + ' seen=' + probe.seen + ' href=' + probe.href);
        return;
      }
    } catch (_) {}

    // Who is logged in? Bind that handle to this account (once). If Instagram is
    // signed in as a DIFFERENT account than this InstaBooster account is bound to,
    // stop and tell the user — otherwise they would earn as an account they may
    // not control, and the task would credit the wrong handle.
    const viewer = parseViewer(event.nativeEvent.data);
    if (viewer && !handleBoundRef.current) {
      handleBoundRef.current = true;
      api.bindHandle(viewer.username)
        .then((res) => {
          // Binding the owner handle promotes the account server-side; refresh so
          // the admin panel appears without a restart.
          if (res && res.role === 'owner') refreshUser().catch(() => {});
        })
        .catch((e) => {
          if (e.code === 'HANDLE_MISMATCH' || e.code === 'HANDLE_TAKEN') {
            setPhase('handle_mismatch');
            setMessage(e.message);
          }
          // other errors: swallow, let the task proceed
        });
      return;
    }

    const obs = parseMessage(event.nativeEvent.data, taskType);
    if (!obs) return; // inconclusive — keep watching, never downgrade a good one

    // A later failure must not overwrite an earlier success: Instagram fires
    // several requests per interaction and some routinely 4xx without meaning
    // the action failed.
    if (observedRef.current && observedRef.current.ok && !obs.ok) return;

    if (__DEV__) console.log('[WV-MATCH]', obs.ok ? 'OK' : 'REFUSED', obs.status, obs.component || obs.url);

    // Accumulate components across the whole session. A combo needs ALL of them:
    // accepting the first one paid 14 coins for a like on a like_comment task,
    // which is half the work at full price.
    if (obs.ok && obs.component) seenRef.current.add(obs.component);

    observedRef.current = { ...obs, components: Array.from(seenRef.current) };
    setObserved(observedRef.current);

    // Issue 3: pay the moment every required action is green — no Verify button,
    // no timer. The server still validates the receipt and is the real gate; this
    // just removes the manual step. Guarded so the many messages Instagram fires
    // per interaction cannot double-submit.
    const need = componentsFor(taskType);
    const have = Array.from(seenRef.current);
    const complete = need.every((c) => have.includes(c));
    if (complete && !submittingRef.current && phase === 'idle') {
      autoSubmit();
    }
  };

  const autoSubmit = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    deliveredRef.current = true;  // this screen owns delivery now; no setParams
    setPhase('submitting');
    try {
      const receipt = buildReceipt(observedRef.current);
      if (__DEV__) console.log('[WV-AUTOSUBMIT]', JSON.stringify(receipt));
      const res = await api.verifyTask(task.id, null, receipt);
      if (res.verified) {
        setPhase('paid');
        setMessage(t('webview.paid', { coins: res.coins_earned }));
        await refreshUser().catch(() => {});
        // Let the user see the confirmation, then return to the feed.
        setTimeout(() => navigation.navigate('Feed'), 1400);
      } else {
        setPhase('failed');
        setMessage(res.error || t('postDetail.notDetected'));
      }
    } catch (e) {
      setPhase('failed');
      setMessage(e.message || t('postDetail.notDetected'));
      submittingRef.current = false;  // allow a retry on a transient failure
    }
  };

  const finish = () => {
    deliver();
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: url }}
        // BEFORE content loads: injectedJavaScript alone runs after page load,
        // when Instagram already holds its own reference to window.fetch. Both are
        // set because the script is idempotent (window.__igHooked guards it) and
        // the second call covers SPA navigations.
        injectedJavaScriptBeforeContentLoaded={injected}
        injectedJavaScript={injected}
        // Bridge smoke test. Four attempts produced NO messages at all, not even
        // the heartbeat — so before blaming the patterns we have to know whether
        // postMessage works here AT ALL. onLoadEnd runs native-side, so this
        // fires regardless of what the injected script did.
        onLoadProgress={__DEV__ ? (e) => {
          if (e.nativeEvent.progress === 1 && !bridgeProbed.current) {
            bridgeProbed.current = true;
            webRef.current?.injectJavaScript(
              'window.ReactNativeWebView.postMessage(JSON.stringify({__igProbe:true,href:location.href.slice(0,120),hooked:!!window.__igHooked,fetchCalls:window.__igFetchCalls||0,xhrCalls:window.__igXhrCalls||0,seen:window.__igSeen||0}));true;'
            );
          }
        } : undefined}
        ref={webRef}
        onMessage={handleMessage}
        onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
        onLoadEnd={() => setLoading(false)}
        // Instagram serves a different (and far more automatable) page to desktop
        // user agents; the mobile web app is what a phone should get.
        userAgent="Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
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
        startInLoadingState
        style={styles.web}
      />

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}

      <View style={styles.bar}>
        {/* One row per required action, each with its OWN state.
            A single combined line could not show that a like was done while a
            comment was still outstanding — it read as "done" the moment anything
            matched, which is exactly how a half-finished combo looked complete. */}
        <View style={styles.checklist}>
          {componentsFor(taskType).map((step) => {
            const done = (observed?.components || []).includes(step);
            return (
              <View key={step} style={styles.checkRow}>
                <Text style={[styles.checkMark, done && styles.checkMarkDone]}>
                  {done ? '✓' : '○'}
                </Text>
                <Text style={[styles.checkLabel, done && styles.checkLabelDone]}>
                  {t('webview.step_' + step)}
                </Text>
                <Text style={[styles.checkState, done && styles.checkStateDone]}>
                  {done ? t('webview.stepDone') : t('webview.stepWaiting')}
                </Text>
              </View>
            );
          })}
        </View>

        {/* No Verify button and no timer: the task pays itself the moment every
            row is green (issue 3). The right-hand element reflects that state
            instead of asking for a tap. */}
        {phase === 'submitting' ? (
          <View style={styles.doneBtn}><ActivityIndicator color="#fff" /></View>
        ) : phase === 'paid' ? (
          <View style={[styles.doneBtn, styles.doneBtnPaid]}>
            <Text style={styles.doneText}>✓</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.doneBtn} onPress={finish}>
            <Text style={styles.doneText}>{t('webview.done')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Terminal overlays. handle_mismatch and a hard failure both need the user
          to read something before leaving, unlike the silent happy path. */}
      {(phase === 'paid' || phase === 'failed' || phase === 'handle_mismatch') && (
        <View style={styles.overlay}>
          <Text style={styles.overlayIcon}>
            {phase === 'paid' ? '🪙' : phase === 'handle_mismatch' ? '🔁' : '⚠️'}
          </Text>
          <Text style={styles.overlayText}>{message}</Text>
          {phase !== 'paid' && (
            <TouchableOpacity style={styles.overlayBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.doneText}>{t('common.back')}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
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

  checklist: { flex: 1, paddingRight: 12 },
  checkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  // Fixed width so the labels line up whether the mark is a circle or a tick —
  // text that shifts sideways as steps complete reads as a glitch.
  checkMark: { width: 18, fontSize: 14, color: colors.textSecondary },
  checkMarkDone: { color: colors.success, fontWeight: '700' },
  checkLabel: { flex: 1, fontSize: 13, color: colors.textSecondary },
  checkLabelDone: { color: colors.text, fontWeight: '600' },
  checkState: { fontSize: 11, color: colors.textSecondary },
  checkStateDone: { color: colors.success, fontWeight: '700' },
  // Dimmed until every step is done: leaving early forfeits the task, so the
  // button should not look like the obvious next tap while work remains.
  doneBtnPending: { opacity: 0.5 },
  doneBtnPaid: { backgroundColor: colors.success },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.88)',
    alignItems: 'center', justifyContent: 'center', padding: 32,
  },
  overlayIcon: { fontSize: 52, marginBottom: 14 },
  overlayText: { color: '#fff', fontSize: 17, textAlign: 'center', lineHeight: 24 },
  overlayBtn: {
    marginTop: 22, backgroundColor: colors.primary,
    paddingHorizontal: 26, paddingVertical: 12, borderRadius: 10,
  },
  doneBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8,
  },
  doneText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
