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
    /\/web\/friendships\/\d+\/follow\/?/i,
    /\/api\/v1\/friendships\/create\/\d+/i,
    /\/friendships\/\d+\/follow/i,
  ],
  like: [
    /\/web\/likes\/\d+\/like\/?/i,
    /\/api\/v1\/media\/\d+\/like\/?/i,
    /\/likes\/\d+\/like/i,
  ],
  // Comment posting DOES have a recognisable endpoint, but a 200 only proves the
  // POST was accepted — not that the comment persisted, matched what the campaign
  // asked for, or was not deleted a second later. The old API path could prove all
  // of that by naming the author. This is a genuine downgrade and the pricing
  // should reflect it.
  comment: [
    /\/web\/comments\/\d+\/add\/?/i,
    /\/api\/v1\/media\/\d+\/comment\/?/i,
  ],
};

// Combo task types verify through their strongest component, mirroring the API
// path this replaces: like_comment and full were always anchored on the comment.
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
export function buildInjectedJS(taskType) {
  const patterns = patternsFor(taskType).map((r) => r.source);
  return `
(function () {
  if (window.__igHooked) return;
  window.__igHooked = true;

  var PATTERNS = ${JSON.stringify(patterns)}.map(function (s) { return new RegExp(s, 'i'); });

  function matches(url) {
    try {
      for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].test(String(url))) return true;
    } catch (e) {}
    return false;
  }

  function report(url, status) {
    try {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        __ig: true, url: String(url).slice(0, 300), status: status
      }));
    } catch (e) {}
  }

  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function () {
      var url = (arguments[0] && arguments[0].url) ? arguments[0].url : arguments[0];
      var p = origFetch.apply(this, arguments);
      if (matches(url)) {
        p.then(function (r) { report(url, r && r.status); })
         .catch(function () { report(url, 0); });
      }
      return p;
    };
  }

  var origOpen = XMLHttpRequest.prototype.open;
  var origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) {
    this.__igUrl = u;
    return origOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    var xhr = this;
    if (matches(xhr.__igUrl)) {
      xhr.addEventListener('loadend', function () { report(xhr.__igUrl, xhr.status); });
    }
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
export function parseMessage(raw) {
  let msg;
  try { msg = JSON.parse(raw); } catch (_) { return null; }
  if (!msg || msg.__ig !== true) return null;

  const status = Number(msg.status);

  if (status >= 200 && status < 300) return { ok: true, url: msg.url, status };

  // 4xx: Instagram refused. Note 429 is excluded deliberately — a rate limit means
  // "not right now", not "you did not do it".
  if (status >= 400 && status < 500 && status !== 429) {
    return { ok: false, url: msg.url, status };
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
    status: observation.status || null,
    observed_at: new Date().toISOString(),
  };
}

export default { buildInjectedJS, parseMessage, buildReceipt, SIGNALS, patternsFor };
