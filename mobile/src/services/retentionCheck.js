/**
 * Retention re-check: read whether a past action is STILL in place.
 *
 * Unlike webviewReceipt (which watches a mutation as it happens), this loads a
 * profile or post that the user already acted on and READS the current state:
 *   follow  -> does the profile's action button say "Following" / "Requested"?
 *   like    -> is the post's like button in the liked state?
 *   comment -> hard to read reliably, so treated as UNREADABLE (never reclaimed).
 *
 * Reports one of: 'ok' (still done), 'gone' (undone), 'unreadable' (couldn't tell
 * — the server never reclaims on this). Reads only the DOM; posts no cookies.
 */

/** The URL to load for a given item. */
export function urlForItem(item) {
  if (item.task_type === 'follow' && item.target_handle) {
    return `https://www.instagram.com/${item.target_handle}/`;
  }
  return item.permalink || (item.media_id
    ? `https://www.instagram.com/p/${item.media_id}/` : null);
}

/**
 * Injected into the loaded page. After it settles, it reads the relevant state
 * and posts { __igRetention: true, completion_id, state }.
 */
export function buildRetentionJS(item) {
  const kind = item.task_type === 'follow' ? 'follow'
    : (item.task_type === 'like' ? 'like' : 'comment');
  const completionId = item.completion_id;

  return `
(function () {
  var COMPLETION_ID = ${JSON.stringify(completionId)};
  var KIND = ${JSON.stringify(kind)};

  function post(state) {
    try {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        __igRetention: true, completion_id: COMPLETION_ID, state: state
      }));
    } catch (e) {}
  }

  function readFollow() {
    // Instagram's own copy: a following relationship shows a button labelled
    // "Following" or "Requested" (private). "Follow"/"Follow Back" means gone.
    var btns = document.querySelectorAll('button, div[role="button"]');
    for (var i = 0; i < btns.length; i++) {
      var txt = (btns[i].textContent || '').trim().toLowerCase();
      if (txt === 'following' || txt === 'requested') return 'ok';
      if (txt === 'follow' || txt === 'follow back') return 'gone';
    }
    return 'unreadable';
  }

  function readLike() {
    // The like button's accessibility label flips between "Like" and "Unlike".
    var svgs = document.querySelectorAll('svg[aria-label]');
    for (var i = 0; i < svgs.length; i++) {
      var lbl = (svgs[i].getAttribute('aria-label') || '').toLowerCase();
      if (lbl === 'unlike') return 'ok';       // currently liked
      if (lbl === 'like')   return 'gone';     // not liked
    }
    return 'unreadable';
  }

  function check() {
    try {
      if (KIND === 'follow') return post(readFollow());
      if (KIND === 'like')   return post(readLike());
      // Comment presence is not reliably readable without knowing the exact text
      // and paging the thread. Never reclaim on a guess.
      return post('unreadable');
    } catch (e) { post('unreadable'); }
  }

  // The page is a SPA; give it a moment, then read. Retry a few times in case the
  // button renders late, but always post SOMETHING so the server hears back.
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    var state = KIND === 'follow' ? readFollow() : (KIND === 'like' ? readLike() : 'unreadable');
    if (state !== 'unreadable' || tries >= 6) { clearInterval(iv); post(state); }
  }, 1200);
  true;
})();
true;`;
}

export function parseRetention(raw) {
  let msg;
  try { msg = JSON.parse(raw); } catch (_) { return null; }
  if (!msg || msg.__igRetention !== true) return null;
  const state = ['ok', 'gone', 'unreadable'].includes(msg.state) ? msg.state : 'unreadable';
  return { completion_id: msg.completion_id, state };
}

export default { urlForItem, buildRetentionJS, parseRetention };
