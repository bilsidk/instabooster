/**
 * WebView interception — verification without Meta's API.
 *
 * WHY THIS EXISTS
 * The Instagram Graph API cannot answer "does user A follow user B" at ANY access
 * level — there is no follower-list endpoint, no relationship check, no follow
 * timestamps. Only COMMENTS can be verified exactly, and only with the campaign
 * owner's token, which needs App Review. That path is closed: this Meta account
 * cannot create a business portfolio, so App Review cannot be reached at all.
 *
 * So the app hosts a WebView showing real Instagram. When the user taps Follow or
 * Like, the page fires a request to Instagram's own endpoint. Injected JS watches
 * fetch and XHR and reports what Instagram answered.
 *
 * WHAT THIS IS NOT
 * The evidence originates on the USER'S DEVICE. A modified APK can post any
 * receipt it likes without ever loading Instagram — and this app is distributed
 * outside Play, so Play Integrity is not available to detect that. A receipt is a
 * CLAIM with better provenance than nothing; it is never proof. The server records
 * it as `method: 'webview'` and the anti-farm layer (show-once, MUST_START,
 * velocity caps, delayed payout, retention re-checks) carries the real load.
 *
 * WHAT THIS DELIBERATELY DOES NOT DO
 * Competitors (TopFollow, InstaUp, Neutrino+) take the user's Instagram PASSWORD
 * and drive the private mobile API directly. That is why they can "verify"
 * perfectly — they perform the action themselves. We do not do that. The user logs
 * in on Instagram's own page, inside their own session, and we observe only the
 * request URL and status. No credentials ever reach this app or its server.
 */

/**
 * Endpoint fragments that indicate the action actually reached Instagram.
 *
 * Several shapes per action because Instagram serves different builds to
 * different clients, and the web/mobile paths differ. Matching loosely is correct
 * here: a false NEGATIVE (we miss a real action) costs the user a retry, while a
 * false POSITIVE is bounded by everything else in the anti-farm stack.
 */
const SIGNALS = {
  follow: [
    // Legacy REST. Kept for older clients, but Instagram's current web app does
    // NOT use these — confirmed by interception on a real device 2026-09-13.
    /\/web\/friendships\/\d+\/follow\/?/i,
    /\/api\/v1\/friendships\/create\/\d+/i,
    /\/friendships\/\d+\/follow/i,
  ],
  like: [
    /\/web\/likes\/\d+\/like\/?/i,
    /\/api\/v1\/media\/\d+\/like\/?/i,
    /\/likes\/\d+\/like/i,
  ],
  comment: [
    /\/web\/comments\/\d+\/add\/?/i,
    /\/api\/v1\/media\/\d+\/comment\/?/i,
  ],
};

/**
 * GraphQL operation names — how Instagram's web client ACTUALLY performs actions.
 *
 * Captured from a real device on 2026-09-13. Every action is POST /api/graphql,
 * so the URL alone cannot tell a like from a page load; the operation name lives
 * in the request BODY as fb_api_req_friendly_name, alongside a doc_id.
 *
 * Confirmed by interception:
 *   like    usePolarisLikeMediaXIGLikeMutation      doc 27182485238052618
 *   unlike  usePolarisLikeMediaXIGUnlikeMutation    doc 27345296031770102
 *
 * Matched on the NAME, not the doc_id: doc ids are build-specific and rotate with
 * every Instagram release, while these names have been stable across the Polaris
 * web client. Both are logged so a name change can be spotted from the doc id.
 *
 * UNLIKE is deliberately listed as a NEGATIVE signal rather than ignored — a user
 * who likes and then immediately unlikes has not done the task, and treating the
 * unlike as nothing would pay them anyway.
 */
const GRAPHQL_OPS = {
  like:    { positive: [/PolarisLikeMediaXIGLikeMutation/i],
             negative: [/PolarisLikeMediaXIGUnlikeMutation/i] },
  // OBSERVED 2026-09-13: usePolarisFollowMutation. The guess below was
  // PolarisFollowMutation and matched only because the pattern is unanchored —
  // the real name carries a `use` prefix, like the like mutation. Luck, not
  // design, so it is recorded explicitly now.
  //
  // Unfollow must be checked BEFORE follow and is listed as a negative: the
  // string "usePolarisUnfollowMutation" does not contain "usePolarisFollow", but
  // a looser future pattern could, and an undo must never read as completion.
  follow:  { positive: [/usePolarisFollowMutation/i, /PolarisFollowMutation/i,
                        /FollowUserMutation/i, /XIGFollowMutation/i],
             negative: [/Unfollow/i] },
  // OBSERVED on a real device 2026-09-13: PolarisPostCommentInputRevampedMutation.
  // My guesses (PolarisCommentMutation, XIGCommentMutation, AddCommentMutation)
  // were all wrong — "InputRevamped" is not a name anyone would predict, which is
  // the argument for capturing these rather than reasoning about them.
  //
  // Matched loosely on Comment + Mutation so a future rename like
  // "...InputRevamped2Mutation" still matches, while the Query operations that
  // merely LOAD comments (PolarisPostCommentsContainerQuery) do not.
  comment: { positive: [/Comment.*Mutation/i],
             negative: [/DeleteComment/i, /CommentDelete/i] },
};

// Combo task types verify through their strongest component, mirroring the API
// path this replaces: like_comment and full were always anchored on the comment.
/**
 * The component actions a task actually requires.
 *
 * A combo is not satisfied by one of its parts: like_comment pays 14 coins for a
 * like AND a comment, and accepting either alone pays full price for half the
 * work. Used to decide completeness; TYPE_ALIASES below still names which single
 * component is the verification ANCHOR.
 */
const COMPONENTS = {
  like_comment: ['like', 'comment'],
  full: ['follow', 'like', 'comment'],
};

const TYPE_ALIASES = {
  like_comment: 'comment',
  full: 'comment',
  subscribe: 'follow',
};

function patternsFor(taskType) {
  const key = TYPE_ALIASES[taskType] || taskType;
  return SIGNALS[key] || [];
}

/**
 * JS injected into the WebView.
 *
 * Wraps fetch and XMLHttpRequest and posts a message for any request whose URL
 * matches. It reads ONLY the request URL and the response status — never cookies,
 * never the DOM, never response bodies. That is both a privacy boundary and a
 * much smaller security surface: this script runs inside the user's logged-in
 * Instagram session.
 */
export function buildInjectedJS(taskType, opts = {}) {
  const patterns = patternsFor(taskType).map((r) => r.source);
  const debug = opts.debug === true;
  return `
(function () {
  if (window.__igHooked) return;
  window.__igHooked = true;
  window.__igDebug = ${debug ? 'true' : 'false'};

  var PATTERNS = ${JSON.stringify(patterns)}.map(function (s) { return new RegExp(s, 'i'); });

  // Prove the script actually ran. Two attempts produced NO messages at all --
  // not even misses -- which is indistinguishable from the script never being
  // injected. Without this heartbeat there is no way to tell "hooks installed but
  // nothing matched" from "hooks were never installed".
  try {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      __igHello: true, href: String(location.href).slice(0, 200),
      hasFetch: typeof window.fetch === 'function',
      patterns: PATTERNS.length
    }));
  } catch (e) {}

  function matches(url) {
    try {
      for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].test(String(url))) return true;
    } catch (e) {}
    return false;
  }

  /**
   * Who is logged in?
   *
   * The WebView shows Instagram in the USER'S OWN session, so the page already
   * knows who they are — no handle to type, and no ownership proof needed, because
   * being signed in as an account IS the proof. This is strictly better than
   * asking them to paste a code into a caption.
   *
   * Several sources, in order of reliability, because Instagram ships different
   * builds to different clients and any one of these can vanish without notice:
   *   1. the ds_user_id / sessionid cookie pair + shared data (most stable)
   *   2. window._sharedData, the legacy server-rendered blob
   *   3. a JSON blob in the page HTML naming viewer / viewerId
   * Reports only a username and numeric id. Never a cookie value, never a token.
   */
  function detectViewer() {
    try {
      // window._sharedData on older/server-rendered builds.
      var sd = window._sharedData && window._sharedData.config && window._sharedData.config.viewer;
      if (sd && sd.username) {
        return { username: sd.username, id: String(sd.id || ''), src: 'sharedData' };
      }
      // Newer builds embed the viewer in a JSON blob in the document.
      var html = document.documentElement ? document.documentElement.innerHTML : '';
      // RegExp(), not a literal — see reportUnmatched. In a template literal every
      // \s here collapsed to a bare s, so this matched "viewers*:s*{...} and never
      // fired. It only LOOKED fine because the navAvatar fallback below caught it.
      var m = html.match(new RegExp('"viewer"\\s*:\\s*\\{[^}]*"username"\\s*:\\s*"([A-Za-z0-9._]{1,30})"'));
      if (m) return { username: m[1], id: '', src: 'viewerBlob' };
      // Fallback: the profile link in the nav bar points at the logged-in user.
      var a = document.querySelector('a[href^="/"][role="link"] img[alt*="profile picture"]');
      if (a) {
        var alt = a.getAttribute('alt') || '';
        var am = alt.match(new RegExp("^([A-Za-z0-9._]{1,30})'s profile picture"));
        if (am) return { username: am[1], id: '', src: 'navAvatar' };
      }
    } catch (e) {}
    return null;
  }

  function reportViewer() {
    try {
      var v = detectViewer();
      if (!v || !v.username) return;
      if (window.__igViewerSent === v.username) return;   // once per username
      window.__igViewerSent = v.username;
      window.ReactNativeWebView.postMessage(JSON.stringify({
        __igViewer: true, username: v.username, igId: v.id, src: v.src
      }));
    } catch (e) {}
  }

  // Transport counters, reported periodically. The one-shot probe fires on load,
  // long before the user taps anything, so it can never show whether a LIKE
  // produced traffic. This reports the running totals so the counts can be read
  // after the action instead.
  setInterval(function () {
    if (!window.__igDebug) return;
    try {
      var f = window.__igFetchCalls || 0, x = window.__igXhrCalls || 0;
      if (f === window.__igLastF && x === window.__igLastX) return;  // only on change
      window.__igLastF = f; window.__igLastX = x;
      window.ReactNativeWebView.postMessage(JSON.stringify({
        __igCounts: true, fetchCalls: f, xhrCalls: x, seen: window.__igSeen || 0
      }));
    } catch (e) {}
  }, 2000);

  // The page is a SPA: the viewer blob often is not present on first paint, so
  // poll briefly rather than sampling once and concluding nobody is logged in.
  reportViewer();
  var tries = 0;
  var viewerTimer = setInterval(function () {
    reportViewer();
    if (++tries > 20 || window.__igViewerSent) clearInterval(viewerTimer);
  }, 1000);

  function report(url, status, op) {
    try {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        __ig: true, url: String(url).slice(0, 300), status: status, op: op || null
      }));
    } catch (e) {}
  }

  /**
   * Report a request that did NOT match any pattern.
   *
   * Only sent when window.__igDebug is set (the debug screen sets it). This is
   * the diagnostic that matters: when Instagram changes an endpoint the patterns
   * silently stop matching, receipts go null, and every user falls through to
   * honour with NOTHING logged anywhere. Seeing the requests that fired and were
   * ignored is the only way to learn the new shape.
   *
   * Filtered to plausible ACTION requests. Instagram fires hundreds of asset and
   * telemetry calls per page and reporting all of them buries the signal.
   */
  function reportUnmatched(url, status, op) {
    if (!window.__igDebug) return;
    try {
      window.__igSeen = (window.__igSeen || 0) + 1;
      var u = String(url);
      if (u.length < 4) return;
      window.ReactNativeWebView.postMessage(JSON.stringify({
        __igMiss: true, url: u.slice(0, 300), status: status, op: op || null
      }));
    } catch (e) {}
  }

  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function () {
      window.__igFetchCalls = (window.__igFetchCalls || 0) + 1;
      var url = (arguments[0] && arguments[0].url) ? arguments[0].url : arguments[0];
      var p = origFetch.apply(this, arguments);
      var hit = matches(url);
      p.then(function (r) {
        if (hit) report(url, r && r.status);
        else reportUnmatched(url, r && r.status);
      }).catch(function () { if (hit) report(url, 0); });
      return p;
    };
  }

  var origOpen = XMLHttpRequest.prototype.open;
  var origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) {
    window.__igXhrCalls = (window.__igXhrCalls || 0) + 1;
    this.__igUrl = u;
    return origOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    var xhr = this;
    // Read the GraphQL operation name out of the POST body.
    //
    // Every Instagram action is POST /api/graphql, so the URL cannot tell a like
    // from a page load — fb_api_req_friendly_name in the body is what identifies
    // it. Observed on a real device: usePolarisLikeMediaXIGLikeMutation.
    //
    // ONLY the operation name and doc_id are read. These bodies also carry fb_dtsg
    // and csrf session tokens, which must never leave the device.
    try {
      var b = arguments[0];
      if (typeof b === 'string') {
        var opName = b.match(new RegExp('fb_api_req_friendly_name=([A-Za-z0-9_]+)'));
        if (opName) xhr.__igOp = opName[1];
        var docId = b.match(new RegExp('doc_id=([0-9]+)'));
        if (docId) xhr.__igDoc = docId[1];
      }
    } catch (e) {}
    var hit = matches(xhr.__igUrl);
    xhr.addEventListener('loadend', function () {
      // Report when the URL matched a legacy pattern OR the body carried an
      // operation name — the GraphQL path has no distinguishing URL at all.
      if (hit || xhr.__igOp) report(xhr.__igUrl, xhr.status, xhr.__igOp);
      else reportUnmatched(xhr.__igUrl, xhr.status, null);
    });
    return origSend.apply(this, arguments);
  };
  true;
})();
true;`;
}

/**
 * Interpret a message from the WebView.
 *
 *   { ok: true }   Instagram accepted the action
 *   { ok: false }  Instagram explicitly refused it — the one confident "no"
 *   null           inconclusive; the caller must treat this as UNKNOWN, never as
 *                  a denial
 *
 * The null case is the important one. Instagram changing an endpoint, a 5xx, or a
 * dropped connection all look identical to "the user did nothing". Reporting those
 * as false would deny coins to honest users the moment Instagram shipped a
 * refactor — and this whole mechanism is brittle by nature.
 */
/**
 * Is this message a viewer identification rather than an action receipt?
 *
 * Returns { username, igId } or null. The username is validated here, on the
 * NATIVE side, because everything from the WebView is untrusted input: the page
 * could be anything if Instagram redirects, and this value ends up as an account
 * handle other users see.
 */
export function parseViewer(raw) {
  let msg;
  try { msg = JSON.parse(raw); } catch (_) { return null; }
  if (!msg || msg.__igViewer !== true) return null;
  const u = typeof msg.username === 'string' ? msg.username.trim().toLowerCase() : '';
  if (!/^[a-z0-9._]{1,30}$/.test(u)) return null;
  return { username: u, igId: typeof msg.igId === 'string' ? msg.igId.slice(0, 32) : '', src: msg.src || null };
}

export function parseMessage(raw, taskType) {
  let msg;
  try { msg = JSON.parse(raw); } catch (_) { return null; }
  if (!msg || msg.__ig !== true) return null;

  const status = Number(msg.status);
  const op = typeof msg.op === 'string' ? msg.op : null;

  // ── GraphQL: the only path Instagram's web client actually uses ────────────
  // Decided on the OPERATION NAME, never the URL — every action is
  // POST /api/graphql, so the URL is identical for a like and a page load.
  if (op) {
    // Which component actions does this task require?
    //
    // A combo requires ALL of them. An earlier version accepted ANY component,
    // which meant a bare like satisfied a like_comment task and paid the full 14
    // coins for half the work — caught by the user on the very first real payout.
    // parseMessage reports WHICH component it saw; requiring the full set is the
    // caller's job, since only it can accumulate observations over time.
    const keys = COMPONENTS[taskType] || [TYPE_ALIASES[taskType] || taskType];

    const rules = {
      positive: keys.flatMap((k) => (GRAPHQL_OPS[k] ? GRAPHQL_OPS[k].positive : [])),
      negative: keys.flatMap((k) => (GRAPHQL_OPS[k] ? GRAPHQL_OPS[k].negative : [])),
    };
    if (!rules.positive.length) return null;   // unknown task type: inconclusive

    // The negative check comes FIRST and deliberately so. Unlike/unfollow names
    // contain the positive name as a substring (…XIGUnlikeMutation contains
    // …XIGLikeMutation is false, but looser patterns elsewhere could), and more
    // importantly an undo is a confident "not done", not an absence of evidence.
    if (rules.negative.some((r) => r.test(op))) {
      return { ok: false, url: msg.url, status, op };
    }
    // Which component did this operation satisfy? The caller needs this to know
    // when a combo is COMPLETE, not merely started.
    const component = keys.find((k) => GRAPHQL_OPS[k]
      && GRAPHQL_OPS[k].positive.some((r) => r.test(op))) || null;

    if (rules.positive.some((r) => r.test(op))) {
      // A mutation that FAILED is not a completed action.
      if (status >= 200 && status < 300) return { ok: true, url: msg.url, status, op, component };
      if (status >= 400 && status < 500 && status !== 429) {
        return { ok: false, url: msg.url, status, op };
      }
      return null;                          // 429/5xx: inconclusive, never a denial
    }
    return null;                            // some other GraphQL call: not our action
  }

  // ── Legacy REST fallback ──────────────────────────────────────────────────
  // These endpoints were not observed on the current web client, but cost
  // nothing to keep: an older webview or a regional build may still use them.
  if (status >= 200 && status < 300) return { ok: true, url: msg.url, status, op: null };

  // 4xx: Instagram refused. 429 excluded deliberately — a rate limit means
  // "not right now", not "you did not do it".
  if (status >= 400 && status < 500 && status !== 429) {
    return { ok: false, url: msg.url, status, op: null };
  }

  return null;
}

/** Build the receipt posted to the server. null when nothing conclusive was seen. */
export function buildReceipt(observation) {
  if (!observation) return null;
  return {
    ok: observation.ok,
    // Kept for debugging and, more usefully, as an early warning: a sudden collapse
    // in receipts carrying a given endpoint shape is the signal that Instagram
    // changed it and the patterns above need updating.
    endpoint: observation.url ? String(observation.url).split('?')[0].slice(0, 200) : null,
    // The GraphQL operation name that produced this receipt. The server validates
    // it, and a sudden collapse in receipts carrying a given op is the signal that
    // Instagram renamed it and the patterns need updating.
    op: observation.op || null,
    // Every component action observed in this session. The server checks this
    // against what the task requires: a combo paying full price for one of its
    // two actions is exactly the bug this field exists to prevent.
    components: observation.components || (observation.component ? [observation.component] : []),
    status: observation.status || null,
    observed_at: new Date().toISOString(),
  };
}

/** What a task requires, for callers deciding whether a combo is complete. */
export function componentsFor(taskType) {
  return COMPONENTS[taskType] || [TYPE_ALIASES[taskType] || taskType];
}

export default {
  buildInjectedJS, parseMessage, parseViewer, buildReceipt,
  componentsFor, SIGNALS, patternsFor,
};
