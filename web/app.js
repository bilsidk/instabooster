/* InstaBooster — buildless web SPA.
 *
 * Architecture mirrors the SubsBooster web app: one global state object `S`,
 * plain functions that mutate it and call render(), a single full re-render, and
 * event delegation off one document-level listener. No framework, no build step.
 *
 * Unlike SubsBooster (which talks to Google/Supabase directly and has no backend
 * of its own), this app is a client for the InstaBooster Express API and speaks the
 * exact same protocol as mobile/src/services/api.js. Both surfaces must stay in
 * sync — if you change a payload here, change it there.
 */
'use strict';

// ── config ──────────────────────────────────────────────────────────────────
// API_URL must match the backend host. Kept as a single constant on purpose:
// the mobile app once had this hardcoded in one file and read from config in
// another, and the mismatch survived a whole debugging session (see api.js).
const API_URL = 'https://insta.viralboostnow.com';
// This is the INSTAGRAM app id (Instagram > API setup with Instagram business login),
// NOT the Facebook App ID shown at the top of the Meta dashboard (1535065531594145).
// They are two ids for the SAME app. Using the Facebook one here makes Instagram reject
// the authorize request with "Invalid request: ... Invalid platform app" only AFTER the
// user logs in — anonymous probes of the authorize URL look fine either way.
// Must match INSTAGRAM_APP_ID in the backend .env: the app that ISSUES the code must be
// the app that REDEEMS it.
const INSTAGRAM_APP_ID = '1536973521391631';

// Scopes and redirect_uri must match mobile/src/services/instagramAuth.js exactly,
// because we reuse the SAME registered redirect URI — no new Meta dashboard entry.
const IG_SCOPE = 'instagram_business_basic,instagram_business_manage_comments';
const REDIRECT_URI = API_URL + '/auth/instagram/callback';

// Anti-farm posture switch. `device_id` on the web lives in localStorage and is
// reset by any incognito window, so MAX_ACCOUNTS_PER_DEVICE is far weaker here
// than on mobile. Set false to make the web spend-and-manage only (campaigns,
// profile, admin) and keep all earning on the harder-to-spoof mobile surface.
// The server enforces nothing extra for web — this only hides the earn UI.
const ALLOW_EARN_ON_WEB = true;

const FALLBACK_DELAY_SECONDS = 30;   // same fallback the mobile PostDetail screen uses

// ISO-3166 country code per locale, for the flag images in the language picker.
// A language is not a country — these are the conventional flag for each locale:
// en->gb, pt->br (Brazil is the larger audience), ar->sa, hi/bn->in/bd.
const LANG_FLAG_CC = {
  en: 'gb', ar: 'sa', fr: 'fr', es: 'es', pt: 'br', tr: 'tr', id: 'id', hi: 'in',
  ru: 'ru', de: 'de', 'zh-CN': 'cn', 'zh-TW': 'tw', bn: 'bd', ja: 'jp', ko: 'kr',
};

// ── state ───────────────────────────────────────────────────────────────────
const S = {
  token: null, me: null, booting: true, busy: false,
  tab: 'tasks',                 // tasks | grow | profile
  view: null,                   // null | task | create | transactions | admin
  loginError: '', authPending: false,
  tasks: null, taskFilter: '', tasksError: '',
  pricing: null,
  myTasks: null, myTasksError: '',
  posts: null,
  tx: null, txError: '',
  admin: null, adminError: '', adminUsers: null, adminQuery: '', adminSaving: '',
  selfTest: null, selfTesting: false, selfTestAs: '',
  analytics: null, anaLoading: false,
  // active task attempt
  task: null, taskStatus: 'idle', countdown: 0, startedAt: null, taskError: '',
};
let _timer = null;

// ── storage ─────────────────────────────────────────────────────────────────
function lsGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch {} }
function lsDel(k) { try { localStorage.removeItem(k); } catch {} }

function getDeviceId() {
  let id = lsGet('_device_id');
  if (!id) {
    id = 'web_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    lsSet('_device_id', id);
  }
  return id;
}

// ── api ─────────────────────────────────────────────────────────────────────
// Mirrors mobile/src/services/api.js: 15s timeout, JSON in/out, server `error`
// field surfaced verbatim, HTTP status appended so a proxy/mod_security page
// (which is HTML, not JSON) can't hide behind a generic message.
async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (S.token) headers.Authorization = 'Bearer ' + S.token;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(API_URL + path, {
      method, headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    const text = await res.text();
    let data; try { data = JSON.parse(text); } catch { data = {}; }
    if (res.status === 401) { signOut(); throw new Error(t('web.session.expired')); }
    if (!res.ok) {
      const err = new Error(data.error || ('Request failed (' + res.status + ')'));
      err.status = res.status; err.code = data.code;
      throw err;
    }
    return data;
  } catch (e) {
    clearTimeout(timer);
    if (e.name === 'AbortError') throw new Error(t('web.session.timedOut'));
    throw e;
  }
}

const api = {
  getMe:        () => request('GET', '/users/me'),
  deleteAccount:() => request('DELETE', '/users/me'),
  getMyPosts:   () => request('GET', '/accounts/posts'),
  disconnect:   () => request('POST', '/accounts/disconnect'),
  getTasks:     (t) => request('GET', '/tasks' + (t ? '?type=' + encodeURIComponent(t) : '')),
  getMyTasks:   () => request('GET', '/tasks/my'),
  createTask:   (d) => request('POST', '/tasks', d),
  getPricing:   () => request('GET', '/tasks/pricing'),
  startTask:    (id) => request('POST', '/tasks/' + id + '/start'),
  verifyTask:   (id, started_at) => request('POST', '/tasks/' + id + '/verify', { started_at, device_id: getDeviceId() }),
  pause:        (id) => request('PATCH', '/tasks/' + id + '/pause'),
  resume:       (id) => request('PATCH', '/tasks/' + id + '/resume'),
  cancel:       (id) => request('PATCH', '/tasks/' + id + '/cancel'),
  getTx:        (off = 0) => request('GET', '/transactions?limit=50&offset=' + off),
  adminStatus:  () => request('GET', '/admin/status'),
  adminSettings:(d) => request('PATCH', '/admin/settings', d),
  adminMode:    (mode, reason) => request('POST', '/admin/mode', { mode, reason }),
  adminPromote: (username, role) => request('POST', '/admin/promote', { username, role }),
  adminGrant:   (username, amount) => request('POST', '/admin/grant-coins', { username, amount }),
  adminUsers:   (username) => request('GET', '/admin/users?username=' + encodeURIComponent(username)),
  adminBan:     (username, reason, unban = false) => request('POST', '/admin/ban', { username, reason, unban }),
  adminSelfTest:(as) => request('GET', '/admin/selftest' + (as ? '?as=' + encodeURIComponent(as) : '')),
  adminAnalytics:(days = 30) => request('GET', '/admin/analytics?days=' + days),
};

// ── auth ────────────────────────────────────────────────────────────────────
// The backend keys its in-memory OAuth session map by the `state` WE generate,
// so the web can reuse the mobile callback untouched: generate state, send the
// user to Instagram, then poll /auth/instagram/status?sid=<state> for the JWT.
// The `web_` prefix lets /auth/done tell a browser return from a mobile one.
function generateState() {
  const r = () => Math.random().toString(36).slice(2);
  return 'web_' + r() + r() + r();
}

function buildAuthUrl(state) {
  return 'https://www.instagram.com/oauth/authorize' +
    '?client_id=' + encodeURIComponent(INSTAGRAM_APP_ID) +
    '&redirect_uri=' + encodeURIComponent(REDIRECT_URI) +
    '&response_type=code' +
    '&scope=' + encodeURIComponent(IG_SCOPE) +
    '&force_authentication=1' +
    '&state=' + encodeURIComponent(state);
}

async function pollForToken(sid) {
  // `sid`, never `session_id` — Namecheap's mod_security 403s the latter before
  // it reaches Node. See src/controllers/authController.js instagramStatus().
  const url = API_URL + '/auth/instagram/status?sid=' + encodeURIComponent(sid) +
              '&device_id=' + encodeURIComponent(getDeviceId());
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(data.error || ('Sign-in failed (HTTP ' + res.status + ')'));
    e.code = data.code;
    throw e;
  }
  return data;   // { ready:false } | { ready:true, token }
}

function signIn() {
  const state = generateState();
  try { sessionStorage.setItem('_oauth_state', state); } catch {}
  const url = buildAuthUrl(state);

  // Popup keeps the SPA alive so it can poll; if the browser blocks it (common on
  // mobile Safari/Chrome) fall back to a top-level redirect. /auth/done then sends
  // the browser back here with ?sid=, which boot() picks up.
  const popup = window.open(url, 'ig_oauth', 'width=460,height=720');
  if (!popup || popup.closed) { window.location.href = url; return; }

  S.authPending = true; S.loginError = ''; render();

  // The popup posts back as soon as it lands on /?sid=… (see boot()). This is only
  // a fast path — the poll below is what actually completes the sign-in, so a
  // browser that drops the message still works.
  const onMsg = (ev) => {
    if (ev.origin !== location.origin) return;               // ignore anything cross-origin
    const d = ev.data;
    if (!d || d.source !== 'instabooster-oauth') return;
    if (d.error) {
      cleanup();
      S.authPending = false; S.loginError = 'Instagram sign-in failed: ' + d.error; render();
    }
    // On success do nothing: the running poll picks the session up on its next tick.
  };
  window.addEventListener('message', onMsg);

  const cleanup = () => {
    clearInterval(iv);
    window.removeEventListener('message', onMsg);
    try { popup.close(); } catch {}
  };

  let tries = 0;
  const iv = setInterval(async () => {
    tries++;
    // The user closed the popup without finishing. Give the in-flight session a
    // few ticks to land, then stop rather than spin for the full 5 minutes.
    if (popup.closed && tries > 4) {
      cleanup();
      S.authPending = false; return render();
    }
    if (tries > 200) {           // ~5 min, matches the server's 10-min session TTL with margin
      cleanup();
      S.authPending = false; S.loginError = t('web.session.signInTimedOut'); return render();
    }
    try {
      const r = await pollForToken(state);
      if (r && r.ready && r.token) {
        cleanup();
        await completeSignIn(r.token);
      }
    } catch (e) {
      // A ready-but-rejected session (DEVICE_LIMIT, ban) is terminal, not transient.
      cleanup();
      S.authPending = false; S.loginError = e.message; render();
    }
  }, 1500);
}

async function completeSignIn(token) {
  S.token = token; lsSet('token', token);
  try { sessionStorage.removeItem('_oauth_state'); } catch {}
  S.authPending = false;
  await loadMe();
  await loadPricing().catch(() => {});
  S.tab = 'tasks'; render();
  // Must load the feed here too. The feed renders a spinner while S.tasks is null,
  // and only boot() and the tab handler call loadTasks() — so without this a fresh
  // sign-in lands on Tasks and spins forever.
  loadTasks();
}

function signOut() {
  S.token = null; S.me = null; lsDel('token');
  S.tasks = S.myTasks = S.tx = S.admin = S.posts = null;
  S.view = null; S.tab = 'tasks';
  render();
}

// ── loaders ─────────────────────────────────────────────────────────────────
async function loadMe() {
  // /users/me returns { user: {...} } — unwrap it. Without this every field on
  // S.me read off the envelope instead of the user, so the profile showed a "?"
  // avatar, "@—" and 0 coins even when the API returned correct data.
  // mobile/src/context/AuthContext.jsx does the same (`data.user`).
  try { const d = await api.getMe(); S.me = (d && d.user) ? d.user : d; }
  catch (e) { if (!/Session expired/.test(e.message)) uiToast(e.message, 'err'); }
}
async function loadPricing() { S.pricing = await api.getPricing(); }

async function loadTasks() {
  S.tasksError = '';
  try { const r = await api.getTasks(S.taskFilter); S.tasks = r.tasks || r || []; }
  catch (e) { S.tasksError = e.message; S.tasks = []; }
  render();
}
async function loadMyTasks() {
  S.myTasksError = '';
  try { const r = await api.getMyTasks(); S.myTasks = r.tasks || r || []; }
  catch (e) { S.myTasksError = e.message; S.myTasks = []; }
  render();
}
async function loadTx() {
  S.txError = '';
  try { const r = await api.getTx(0); S.tx = r.transactions || r || []; }
  catch (e) { S.txError = e.message; S.tx = []; }
  render();
}
async function loadPosts() {
  try { const r = await api.getMyPosts(); S.posts = r.posts || r || []; }
  catch (e) { S.posts = []; uiToast(e.message, 'err'); }
  render();
}
async function loadAdmin() {
  S.adminError = '';
  try { S.admin = await api.adminStatus(); }
  catch (e) { S.adminError = e.message; }
  render();
}

// ── ui primitives ───────────────────────────────────────────────────────────
function uiToast(msg, kind) {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' ' + kind : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 260); }, 3200);
}

function closeModal() { const o = document.querySelector('.modal-overlay'); if (o) o.remove(); }

/* opts: { title, message, fields:[{name,label,type,placeholder,value}], ok, cancel, danger } */
function uiModal(opts) {
  return new Promise(resolve => {
    closeModal();
    const ov = document.createElement('div');
    ov.className = 'modal-overlay';
    const fields = (opts.fields || []).map(f =>
      '<div class="field"><label>' + esc(f.label) + '</label>' +
      '<input name="' + esc(f.name) + '" type="' + esc(f.type || 'text') + '" placeholder="' +
      esc(f.placeholder || '') + '" value="' + esc(f.value == null ? '' : String(f.value)) + '"></div>'
    ).join('');
    ov.innerHTML =
      '<div class="modal">' +
        '<h3>' + esc(opts.title || '') + '</h3>' +
        (opts.message ? '<div class="modal-msg">' + esc(opts.message) + '</div>' : '') +
        fields +
        '<div class="modal-actions">' +
          '<button class="btn neutral" data-m="cancel">' + esc(opts.cancel || 'Cancel') + '</button>' +
          '<button class="btn' + (opts.danger ? ' danger-outline' : '') + '" data-m="ok">' + esc(opts.ok || 'Confirm') + '</button>' +
        '</div>' +
      '</div>';
    ov.addEventListener('click', ev => {
      const b = ev.target.closest('[data-m]');
      if (!b && ev.target !== ov) return;
      if (!b) { closeModal(); return resolve(null); }
      if (b.dataset.m === 'cancel') { closeModal(); return resolve(null); }
      const out = {};
      ov.querySelectorAll('input[name]').forEach(i => out[i.name] = i.value.trim());
      closeModal(); resolve(opts.fields && opts.fields.length ? out : true);
    });
    document.body.appendChild(ov);
    const first = ov.querySelector('input'); if (first) first.focus();
  });
}
const uiConfirm = (title, message, opts) => uiModal(Object.assign({ title, message, ok: 'Confirm' }, opts || {}));

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function fmt(n) { return (n == null ? 0 : Number(n)).toLocaleString(); }
function when(ts) {
  if (!ts) return '';
  const d = new Date(ts), diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return d.toLocaleDateString();
}

// ── task attempt flow ───────────────────────────────────────────────────────
// Mirrors mobile PostDetailScreen: opening the post starts a SERVER-side baseline
// (task_starts). Without that row the server rejects verify with 409 MUST_START —
// that check closed a critical honor-mode farming bypass, so never work around it.
function openTask(task) {
  S.task = task; S.view = 'task';
  S.taskStatus = 'idle'; S.countdown = 0; S.startedAt = null; S.taskError = '';
  if (_timer) { clearInterval(_timer); _timer = null; }
  render();
}

function startCountdown(seconds) {
  S.taskStatus = 'countdown'; S.countdown = seconds;
  if (_timer) clearInterval(_timer);
  _timer = setInterval(() => {
    S.countdown--;
    if (S.countdown <= 0) { clearInterval(_timer); _timer = null; S.taskStatus = 'ready'; S.countdown = 0; }
    render();
  }, 1000);
  render();
}

function openInInstagram() {
  // , not  —  is the global translator from i18n.js.
  const task = S.task;
  const url = task.instagram_media_permalink || ('https://instagram.com/' + task.owner_username);
  window.open(url, '_blank', 'noopener');

  if (S.taskStatus !== 'idle') return;
  S.startedAt = Date.now();
  startCountdown(FALLBACK_DELAY_SECONDS);
  api.startTask(task.id).then(res => {
    // Server's started_at and delay are authoritative over our optimistic guess.
    if (res && res.started_at) S.startedAt = res.started_at;
    if (res && res.delay_seconds) {
      const elapsed = Math.floor((Date.now() - new Date(S.startedAt).getTime()) / 1000);
      const remaining = Math.max(0, res.delay_seconds - elapsed);
      if (_timer) { clearInterval(_timer); _timer = null; }
      if (remaining > 0) startCountdown(remaining);
      else { S.taskStatus = 'ready'; S.countdown = 0; render(); }
    }
  }).catch(() => { /* offline → server falls back to the client started_at */ });
}

async function verifyTask() {
  if (S.taskStatus === 'countdown') { uiToast('Wait ' + S.countdown + 's after opening in Instagram.', 'err'); return; }
  S.taskStatus = 'verifying'; S.taskError = ''; render();
  try {
    const res = await api.verifyTask(S.task.id, S.startedAt);
    if (res.verified) {
      S.taskStatus = 'done';
      uiToast((res.degraded ? '⚠️ ' : '✅ ') + (res.message || ('+' + res.coins_earned + ' coins')), 'ok');
      await loadMe();
      S.view = null; S.task = null;
      loadTasks();
      return;
    }
    S.taskStatus = 'failed';
    S.taskError = res.message || t('web.task.notDetected');
  } catch (e) {
    S.taskStatus = 'failed';
    if (e.code === 'MUST_START') {
      S.taskError = 'Open the post in Instagram first — the server records a baseline when you do.';
    } else {
      const wait = /Wait (\d+)/.exec(e.message);
      S.taskError = wait ? ('Wait ' + wait[1] + 's more before verifying.') : e.message;
    }
  }
  render();
}

// ── campaign actions ────────────────────────────────────────────────────────
async function createCampaign() {
  if (!S.pricing) { uiToast(t('web.campaign.pricingNotLoaded'), 'err'); return; }
  const type = document.querySelector('#c_type').value;
  const n = parseInt(document.querySelector('#c_count').value, 10);
  const mediaSel = document.querySelector('#c_media');
  const media = mediaSel ? mediaSel.value : '';
  if (!n || n < 1) { uiToast(t('web.campaign.enterCount'), 'err'); return; }
  if (type !== 'follow' && !media) { uiToast(t('web.campaign.selectPost'), 'err'); return; }

  S.busy = true; render();
  try {
    const res = await api.createTask({
      task_type: type,
      followers_wanted: n,
      instagram_media_id: media || undefined,
    });
    uiToast('Campaign created — ' + fmt(res.coins_spent) + ' coins spent', 'ok');
    await loadMe();
    S.view = null; S.tab = 'grow';
    loadMyTasks();
  } catch (e) { uiToast(e.message, 'err'); }
  finally { S.busy = false; render(); }
}

async function campaignAction(id, action) {
  if (action === 'cancel') {
    const ok = await uiConfirm(t('web.campaign.cancelTitle'),
      'Remaining slots are refunded at the rate locked when the campaign was created. This cannot be undone.',
      { ok: 'Cancel campaign', cancel: 'Keep it', danger: true });
    if (!ok) return;
  }
  S.busy = true; render();
  try {
    const r = await api[action](id);
    uiToast(action === 'cancel' ? ('Cancelled — ' + fmt(r.refunded ?? r.coins_refunded ?? 0) + ' coins refunded') : ('Campaign ' + action + 'd'), 'ok');
    await loadMe();
    loadMyTasks();
  } catch (e) { uiToast(e.message, 'err'); }
  finally { S.busy = false; render(); }
}

// ── screens ─────────────────────────────────────────────────────────────────
function viewLogin() {
  return '<div class="center">' +
    '<img src="favicon-192.png" alt="" width="84" height="84" style="margin-bottom:16px" onerror="this.style.display=\'none\'">' +
    '<div class="hero-badge">ENGAGEMENT EXCHANGE</div>' +
    '<h1 style="font-size:27px;margin-bottom:8px">InstaBooster</h1>' +
    '<p style="color:var(--text2);max-width:340px;margin-bottom:18px;line-height:1.5">Earn coins by completing verified Instagram tasks, then spend them to grow your own account.</p>' +
    '<div class="feat"><div class="ic">✅</div><div><div class="ft">Verified, not honor-based</div><div class="fd">Follows, likes and comments are checked against the Instagram API.</div></div></div>' +
    '<div class="feat"><div class="ic">🪙</div><div><div class="ft">Earn then spend</div><div class="fd">Complete tasks for coins, run campaigns with them. No purchase required.</div></div></div>' +
    '<div class="feat"><div class="ic">🔒</div><div><div class="ft">Business login</div><div class="fd">Instagram Business Login. We never see or store your password.</div></div></div>' +
    (S.authPending
      ? '<div style="margin-top:20px"><div class="spinner"></div><p class="hint">Waiting for Instagram…</p>' +
        '<button class="btn secondary small" data-act="cancel-auth" style="margin-top:14px">' + esc(t('common.cancel')) + '</button></div>'
      : '<button class="btn" data-act="signin" style="max-width:340px;margin-top:14px">' + esc(t('login.signIn')) + '</button>') +
    (S.loginError ? '<div class="error">' + esc(S.loginError) + '</div>' : '') +
    '<p class="hint" style="max-width:340px;margin-top:18px">Requires an Instagram Business or Creator account.</p>' +
  '</div>';
}

// Parameter is `task`, not `t` — `t` is the global translator.
// Task-type label. Combo types (like_comment, full) live under web.tasks.*, the three
// original single-action types under feed.*. Falls back to the raw type so a new type
// added server-side degrades to something readable instead of blank.
function taskTypeLabel(kind) {
  if (kind === 'like_comment' || kind === 'full') return t('web.tasks.' + kind);
  const v = t('feed.' + kind);
  return v === 'feed.' + kind ? kind : v;
}

function taskCard(task) {
  const icon = task.task_type === 'follow' ? '👤' : task.task_type === 'like' ? '❤️' : '💬';
  return '<div class="card tappable" data-act="open-task" data-id="' + esc(task.id) + '">' +
    '<div class="row-item">' +
      '<div class="avatar">' + (task.owner_profile_pic ? '<img src="' + esc(task.owner_profile_pic) + '" alt="">' : icon) + '</div>' +
      '<div class="info">' +
        '<div class="name">@' + esc(task.owner_username || t('web.misc.creator')) + '</div>' +
        '<div class="meta"><span class="badge type">' + esc(taskTypeLabel(task.task_type)) + '</span> · ' +
          fmt(task.remaining_slots) + ' ' + esc(t('web.misc.slotsLeft')) + '</div>' +
      '</div>' +
      '<div class="act"><span class="pill">🪙 +' + fmt(task.reward) + '</span></div>' +
    '</div>' +
  '</div>';
}

function viewFeed() {
  if (!ALLOW_EARN_ON_WEB) {
    return '<div class="screen"><div class="empty">Earning is available in the mobile app.<br>Use the web app to create and manage campaigns.</div></div>';
  }
  const chips = ['', 'follow', 'like', 'comment'].map(f =>
    '<button class="chip' + (S.taskFilter === f ? ' active' : '') + '" data-act="filter" data-f="' + f + '">' +
    (f === '' ? 'All' : f[0].toUpperCase() + f.slice(1)) + '</button>').join('');
  let body;
  if (S.tasks === null) body = '<div style="padding:40px"><div class="spinner"></div></div>';
  else if (S.tasksError) body = '<div class="error">' + esc(S.tasksError) + '</div>';
  else if (!S.tasks.length) body = '<div class="empty">No tasks available right now.<br>Check back in a little while.</div>';
  else body = S.tasks.map(taskCard).join('');
  return '<div class="screen"><div class="chips">' + chips + '</div>' + body + '</div>';
}

function viewTask() {
  // NOTE: the local task was named `t` before i18n landed; `t` is now the global
  // translator, so it is `task` here. Don't reintroduce a local named `t`.
  const task = S.task;
  if (!task) return viewFeed();
  const steps = {
    follow:  t('web.task.followSteps'),
    like:    t('web.task.likeSteps'),
    comment: t('web.task.commentSteps'),
  }[task.task_type] || [];
  const label = S.taskStatus === 'countdown' ? t('web.task.verifyIn', { seconds: S.countdown })
              : S.taskStatus === 'verifying' ? t('web.task.verifying')
              : t('web.task.verify');
  return '<div class="screen">' +
    '<button class="btn small neutral" data-act="back" style="margin-bottom:14px">' + esc(t('web.task.backBtn')) + '</button>' +
    '<div class="card">' +
      '<div class="row-item">' +
        '<div class="avatar">' + (task.owner_profile_pic ? '<img src="' + esc(task.owner_profile_pic) + '" alt="">' : '👤') + '</div>' +
        '<div class="info"><div class="name">@' + esc(task.owner_username || t('web.misc.creator')) + '</div>' +
        '<div class="meta"><span class="badge type">' + esc(taskTypeLabel(task.task_type)) + '</span></div></div>' +
        '<div class="act"><span class="pill">🪙 +' + fmt(task.reward) + '</span></div>' +
      '</div>' +
    '</div>' +
    '<div class="label">' + esc(t('web.task.howItWorks')) + '</div>' +
    '<ol class="steps">' + steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
    '<button class="btn secondary" data-act="open-ig" style="margin-top:14px">' + esc(t('web.task.openInstagram')) + '</button>' +
    (S.taskStatus === 'countdown'
      ? '<div class="countdown"><div class="lbl">' + esc(t('web.task.waiting')) + '</div><div class="num">' + S.countdown + 's</div></div>'
      : '') +
    '<button class="btn" data-act="verify" style="margin-top:10px"' +
      (S.taskStatus === 'idle' || S.taskStatus === 'countdown' || S.taskStatus === 'verifying' ? ' disabled' : '') +
      '>' + esc(label) + '</button>' +
    (S.taskStatus === 'idle' ? '<p class="hint">' + esc(t('web.task.baselineHint')) + '</p>' : '') +
    (S.taskError ? '<div class="error">' + esc(S.taskError) + '</div>' : '') +
  '</div>';
}

function campaignCard(c) {
  const done = (c.followers_wanted || 0) - (c.remaining_slots || 0);
  const pct = c.followers_wanted ? Math.round(100 * done / c.followers_wanted) : 0;
  const st = (c.status || 'active').toLowerCase();
  const acts = st === 'active'
      ? '<button class="btn small neutral" data-act="camp" data-id="' + esc(c.id) + '" data-do="pause">' + esc(t('myCampaigns.pause')) + '</button>'
      : st === 'paused'
      ? '<button class="btn small neutral" data-act="camp" data-id="' + esc(c.id) + '" data-do="resume">' + esc(t('myCampaigns.resume')) + '</button>'
      : '';
  const cancel = (st === 'active' || st === 'paused')
      ? '<button class="btn small danger-outline" data-act="camp" data-id="' + esc(c.id) + '" data-do="cancel">' + esc(t('common.cancel')) + '</button>' : '';
  return '<div class="card">' +
    '<div class="row-item">' +
      '<div class="info"><div class="name"><span class="badge type">' + esc(c.task_type) + '</span> ' +
        fmt(done) + ' / ' + fmt(c.followers_wanted) + '</div>' +
        '<div class="meta"><span class="badge ' + esc(st) + '">' + esc(st) + '</span> · ' + esc(when(c.created_at)) + '</div></div>' +
    '</div>' +
    '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
    (acts || cancel ? '<div style="display:flex;gap:8px;margin-top:12px">' + acts + cancel + '</div>' : '') +
  '</div>';
}

function viewGrow() {
  let body;
  if (S.myTasks === null) body = '<div style="padding:40px"><div class="spinner"></div></div>';
  else if (S.myTasksError) body = '<div class="error">' + esc(S.myTasksError) + '</div>';
  else if (!S.myTasks.length) body = '<div class="empty">No campaigns yet.<br>Create one to start growing.</div>';
  else body = S.myTasks.map(campaignCard).join('');
  return '<div class="screen">' +
    '<button class="btn" data-act="go-create">+ New campaign</button>' +
    '<div class="label">Your campaigns</div>' + body +
  '</div>';
}

function viewCreate() {
  const p = S.pricing;
  // Default to the flagship: exactly verifiable, farm-resistant, best value for a buyer.
  const type = S._createType || 'like_comment';
  const price = p && p[type] ? p[type] : null;
  const posts = S.posts;
  // A <select> of captions was unusable: captions are frequently junk or empty, so
  // every option looked the same and you could not tell which post you were picking.
  // Thumbnails are the only reliable way to identify a post visually. The hidden
  // <select id="c_media"> is kept so createCampaign() reads the value unchanged.
  const chosen = S._createMedia || (posts && posts.length ? posts[0].id : '');
  // Only a pure follow campaign has no post to attach.
  const mediaField = type === 'follow' ? '' :
    '<div class="label">' + esc(t('createCampaign.selectPost')) + '</div>' +
    (posts === null ? '<div class="spinner"></div>' :
     !posts.length ? '<p class="hint">' + esc(t('createCampaign.noPosts')) + '</p>' :
     '<div class="media-grid">' + posts.map(m => {
        const thumb = m.thumbnail_url || m.media_url || '';
        // Format in the APP's language, not the OS locale — toLocaleDateString() with no
        // argument follows the system, so an Arabic-locale machine showed Arabic-Indic
        // digits even when the app was set to English.
        const when_ = m.timestamp ? new Date(m.timestamp).toLocaleDateString(I18N.getLang()) : '';
        const cap = (m.caption || '').trim();
        return '<button type="button" class="media-item' + (String(m.id) === String(chosen) ? ' sel' : '') + '"' +
          ' data-act="cmedia" data-id="' + esc(m.id) + '"' +
          ' title="' + esc(cap || when_) + '">' +
          (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy">' : '<span class="ph">🖼️</span>') +
          (m.media_type === 'VIDEO' ? '<span class="mt">▶</span>' : '') +
          '<span class="cap">' + esc(when_) + '</span>' +
        '</button>';
      }).join('') + '</div>' +
     '<select id="c_media" style="display:none"><option value="' + esc(chosen) + '" selected></option></select>');
  return '<div class="screen">' +
    '<button class="btn small neutral" data-act="back" style="margin-bottom:14px">← Back</button>' +
    '<div class="label">' + esc(t('createCampaign.campaignType')) + '</div>' +
    // Ordered by verifiability, not by price. The two combo types come first because
    // they are the only ones that can be PROVEN (they are checked through their
    // comment, which names the exact user and can be re-audited later); follow and
    // like are count-delta guesses and are labelled as such so a buyer is never
    // sold more certainty than exists.
    '<div class="type-grid">' + ['like_comment', 'full', 'comment', 'follow', 'like'].map(kind => {
      const pr = p && p[kind];
      if (!pr) return '';
      const label = (kind === 'like_comment' || kind === 'full')
        ? t('web.tasks.' + kind)
        : t('feed.' + kind);
      return '<button type="button" class="type-item' + (type === kind ? ' sel' : '') + '"' +
        ' data-act="ctype" data-t="' + esc(kind) + '">' +
        '<span class="tt">' + esc(label) + '</span>' +
        '<span class="tb ' + (pr.verified ? 'ok' : 'best') + '">' +
          esc(pr.verified ? t('web.tasks.verified') : t('web.tasks.notVerified')) + '</span>' +
        '<span class="tc">🪙 ' + fmt(pr.slot_cost) + '</span>' +
      '</button>';
    }).join('') + '</div>' +
    (price ? '<p class="hint">' + esc(price.verified ? t('web.tasks.verifiedHint') : t('web.tasks.notVerifiedHint')) + '</p>' : '') +
    '<select id="c_type" style="display:none"><option value="' + esc(type) + '" selected></option></select>' +
    mediaField +
    '<div class="label">How many people?</div>' +
    '<input id="c_count" type="number" min="1" step="1" value="10" inputmode="numeric">' +
    (price ? '<div class="card" style="margin-top:12px">' +
        '<div class="row"><span class="l">' + esc(t('web.labels.costPer')) + '</span><span class="v">🪙 ' + fmt(price.slot_cost) + '</span></div>' +
        '<div class="row"><span class="l">' + esc(t('web.labels.earnerGets')) + '</span><span class="v">🪙 ' + fmt(price.reward) + '</span></div>' +
        '<div class="row"><span class="l">' + esc(t('web.labels.yourBalance')) + '</span><span class="v">🪙 ' + fmt(S.me && S.me.coins) + '</span></div>' +
      '</div>' : '') +
    '<button class="btn" data-act="create" style="margin-top:14px"' + (S.busy ? ' disabled' : '') + '>' +
      (S.busy ? 'Creating…' : 'Create campaign') + '</button>' +
  '</div>';
}

function viewProfile() {
  const me = S.me || {};
  const isAdmin = me.role === 'owner' || me.role === 'admin';
  return '<div class="screen">' +
    '<div class="profile-head">' +
      (me.profile_pic_url ? '<img src="' + esc(me.profile_pic_url) + '" alt="">'
                          : '<div class="ph">' + esc((me.username || '?')[0].toUpperCase()) + '</div>') +
      '<h2>@' + esc(me.username || '—') + '</h2>' +
      '<div class="email">' + esc(me.account_type || '') + (me.role && me.role !== 'user' ? ' · ' + esc(me.role) : '') + '</div>' +
    '</div>' +
    // Trust score removed: /users/me does not return it (the old tile always showed
    // a hardcoded 100), and it is an internal anti-cheat signal — surfacing it tells
    // a farmer exactly how close they are to a ban threshold.
    '<div class="stat-grid">' +
      '<div class="card"><div class="big gold">' + fmt(me.coins) + '</div><div class="lbl">' + esc(t('common.coins')) + '</div></div>' +
      '<div class="card"><div class="big">' + fmt(me.tasks_completed) + '</div><div class="lbl">' + esc(t('profile.tasks')) + '</div></div>' +
    '</div>' +
    // "Member since" removed (low value, and the date formatting followed the OS
    // locale rather than the app's). The Instagram account id replaces it: it is
    // what support and the admin panel identify a user by, and it is the id every
    // completion and ban is keyed to — worth being able to read and copy.
    '<div class="label">' + esc(t('profile.title')) + '</div>' +
    '<div class="card">' +
      '<div class="row"><span class="l">' + esc(t('web.labels.instagramId')) + '</span>' +
        '<span class="v" style="font-variant-numeric:tabular-nums;font-size:12.5px;user-select:all">' +
        esc(me.instagram_user_id || '—') + '</span></div>' +
      (me.account_type ? '<div class="row"><span class="l">' + esc(t('web.labels.accountType')) + '</span><span class="v">' + esc(me.account_type) + '</span></div>' : '') +
      (me.role && me.role !== 'user' ? '<div class="row"><span class="l">Role</span><span class="v">' + esc(me.role) + '</span></div>' : '') +
    '</div>' +
    '<button class="btn neutral" data-act="go-tx" style="margin-top:10px">' + esc(t('profile.transactions')) + '</button>' +
    (isAdmin ? '<button class="btn neutral" data-act="go-admin" style="margin-top:10px">' + esc(t('profile.adminPanel')) + '</button>' : '') +
    // Language picker — ported from the live SubsBooster app (app.subsbooster.com).
    // A native <details>/<summary> disclosure: it opens and closes without any JS or
    // render state, and unlike a <select> it can contain a flag IMAGE (an <option>
    // strips markup, and Windows renders flag emoji as the letters "GB").
    '<div class="card"><div class="row">' +
      '<span class="l">' + esc(t('language.title')) + '</span>' +
      '<details class="langpick">' +
        '<summary>' +
          '<img src="https://flagcdn.com/w40/' + esc(LANG_FLAG_CC[I18N.getLang()] || 'gb') + '.png" alt="" width="22" height="16">' +
          esc((I18N.languages[I18N.getLang()] || {}).nativeName || 'English') + ' ▾' +
        '</summary>' +
        '<div class="langmenu">' +
          Object.keys(I18N.languages).map(function (code) {
            var L = I18N.languages[code];
            return '<button type="button" data-act="set-lang" data-lang="' + esc(code) + '"' +
              ' lang="' + esc(code) + '" title="' + esc(L.name) + '">' +
              '<img src="https://flagcdn.com/w40/' + esc(LANG_FLAG_CC[code]) + '.png"' +
                ' alt="' + esc(L.flag) + '" width="22" height="16" loading="lazy">' +
              esc(L.nativeName) +
            '</button>';
          }).join('') +
        '</div>' +
      '</details>' +
    '</div></div>' +
    '<div class="label">Danger zone</div>' +
    '<button class="btn danger-outline" data-act="signout">' + esc(t('profile.signOut')) + '</button>' +
    '<button class="btn danger-outline" data-act="delete-account" style="margin-top:10px">' + esc(t('profile.deleteAccount')) + '</button>' +
    '<p class="hint">Deleting removes your data. Bans and signup-bonus history are retained against your Instagram account ID to prevent evasion.</p>' +
    // Served from this same origin (insta.subsbooster.com/privacy.html etc.). Play
    // requires the privacy policy to be reachable from inside the app, not only
    // from the store listing — don't drop these links.
    '<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:22px 0 4px">' +
      '<a href="privacy.html" style="color:var(--text2);font-size:12.5px">Privacy</a>' +
      '<a href="terms.html" style="color:var(--text2);font-size:12.5px">Terms</a>' +
      '<a href="delete-account.html" style="color:var(--text2);font-size:12.5px">Account deletion</a>' +
    '</div>' +
    '<p class="hint" style="text-align:center">Not affiliated with Instagram or Meta.</p>' +
  '</div>';
}

function viewTx() {
  let body;
  if (S.tx === null) body = '<div style="padding:40px"><div class="spinner"></div></div>';
  else if (S.txError) body = '<div class="error">' + esc(S.txError) + '</div>';
  else if (!S.tx.length) body = '<div class="empty">No transactions yet.</div>';
  else body = '<div class="card">' + S.tx.map(row => {
      const amt = Number(row.amount || 0);
      const col = amt >= 0 ? 'var(--success)' : 'var(--danger)';
      return '<div class="row"><span class="l">' + esc(row.description || row.type || '—') +
        '<br><span style="font-size:11.5px;color:var(--muted)">' + esc(when(row.created_at)) + '</span></span>' +
        '<span class="v" style="color:' + col + '">' + (amt >= 0 ? '+' : '') + fmt(amt) + '</span></div>';
    }).join('') + '</div>';
  return '<div class="screen">' +
    '<button class="btn small neutral" data-act="back" style="margin-bottom:14px">← Back</button>' +
    '<div class="label">Transactions</div>' + body + '</div>';
}

// Settings the server will actually accept — mirrors the `allowed` list in
// src/controllers/adminController.js updateSettings(). Anything else is ignored
// server-side, so don't add a row here without adding it there.
const ADMIN_SETTINGS = [
  ['coins_follow',             'Follow reward',        'Coins paid to the earner'],
  ['coins_like',               'Like reward',          'Coins paid to the earner'],
  ['coins_comment',            'Comment reward',       'Coins paid to the earner'],
  ['house_margin',             'House margin',         'Added on top of each reward to get the slot cost'],
  ['completion_delay_seconds', 'Verify delay (s)',     'Wait after opening a post before verify is allowed'],
  ['daily_limit_user',         'Daily limit — user',   'Max tasks per day, standard account'],
  ['daily_limit_premium',      'Daily limit — premium','Max tasks per day, premium account'],
  ['max_campaigns_per_user',   'Max campaigns',        'Concurrent campaigns per user'],
];

function statTile(label, value, cls) {
  return '<div class="card" style="flex:1;min-width:104px;text-align:center;margin-bottom:0">' +
    '<div class="big' + (cls ? ' ' + cls : '') + '" style="font-size:22px;font-weight:800">' + esc(value) + '</div>' +
    '<div class="lbl" style="color:var(--text2);font-size:11.5px;margin-top:3px">' + esc(label) + '</div>' +
  '</div>';
}

/**
 * Analytics block. Bars are plain divs — a chart library is not worth a dependency on
 * a buildless page, and a 30-point series reads fine as a sparkline.
 */
function analyticsHTML(a) {
  const k = a.kpi || {};
  const spark = (series, colour) => {
    const vals = (series || []).map(function (r) { return r.v; });
    const max = Math.max.apply(null, vals.concat([1]));
    return '<div style="display:flex;align-items:flex-end;gap:1px;height:38px;margin-top:6px">' +
      vals.map(function (v) {
        const h = Math.max(2, Math.round((v / max) * 38));
        return '<div title="' + esc(String(v)) + '" style="flex:1;height:' + h + 'px;background:' + colour + ';border-radius:1px"></div>';
      }).join('') + '</div>';
  };
  const row = (l, v) => '<div class="row"><span class="l">' + esc(l) + '</span><span class="v">' + esc(String(v)) + '</span></div>';

  return '<div class="card" style="margin-top:8px">' +
      row('Users', fmt(k.users_total) + '  (new: ' + fmt(k.new_range) + ', active: ' + fmt(k.active_range) + ')') +
      row('Campaigns', fmt(k.campaigns_total) + '  (active: ' + fmt(k.campaigns_active) + ')') +
      row('Completions', fmt(k.completions_total)) +
      // The number that says whether the economy is trustworthy: honor completions were
      // granted with no proof and can never be audited.
      row('API-verified', (k.verified_pct === null ? '—' : k.verified_pct + '%') +
          '  (api ' + fmt(k.completions_api) + ' / honor ' + fmt(k.completions_honor) + ')') +
      row('Coins in circulation', fmt(k.coins_in_circulation)) +
      row('Accounts ever seen', fmt(k.accounts_ever) + '  (banned now: ' + fmt(k.banned_users) + ')') +
      row('Referrals', fmt(k.referrals_total) + '  (blocked: ' + fmt(k.referrals_blocked) + ')') +
    '</div>' +
    '<div class="card"><div class="lbl" style="color:var(--text2);font-size:12px">Completions / day</div>' +
      spark(a.series && a.series.completions, 'var(--primary)') + '</div>' +
    '<div class="card"><div class="lbl" style="color:var(--text2);font-size:12px">New users / day</div>' +
      spark(a.series && a.series.new_users, 'var(--success)') + '</div>' +
    '<div class="card"><div class="lbl" style="color:var(--text2);font-size:12px">By task type</div>' +
      ((a.breakdown && a.breakdown.by_task_type) || []).map(function (r) {
        return '<div class="row"><span class="l">' + esc(taskTypeLabel(r.task_type)) + '</span><span class="v">' + fmt(r.n) + '</span></div>';
      }).join('') + '</div>';
}

function viewAdmin() {
  const a = S.admin;
  if (S.adminError) return '<div class="screen"><button class="btn small neutral" data-act="back">← Back</button><div class="error">' + esc(S.adminError) + '</div></div>';
  if (!a) return '<div class="screen"><div style="padding:40px"><div class="spinner"></div></div></div>';

  // The API returns `api_mode`, not `mode`, and the only valid values are
  // 'live' and 'degraded' — 'honor' is rejected with a 400.
  const mode = a.api_mode || 'unknown';
  const st = a.stats || {};
  const cfg = a.settings || {};

  const stats =
    '<div class="label">Overview</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      statTile('Users', fmt(st.users)) +
      statTile('Premium', fmt(st.premium_users)) +
      statTile('Banned', fmt(st.banned_users), st.banned_users > 0 ? '' : '') +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
      statTile('Active campaigns', fmt(st.active_tasks)) +
      statTile('Coins in circulation', fmt(st.total_coins_in_circulation), 'gold') +
    '</div>' +
    '<div class="label">Completions</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      statTile('Verified', fmt(st.verified_completions)) +
      statTile('Pending', fmt(st.pending_completions)) +
      statTile('Reclaimed', fmt(st.reclaimed_completions)) +
    '</div>' +
    (Number(st.reclaimed_completions) > 0
      ? '<p class="hint">Reclaimed completions are payouts an audit later found to be fake. A rising count means farming pressure.</p>' : '');

  const settingsRows = ADMIN_SETTINGS.map(([key, label, hint]) =>
    '<div class="row" style="align-items:flex-start">' +
      '<span class="l" style="flex:1">' + esc(label) +
        '<br><span style="font-size:11px;color:var(--muted)">' + esc(hint) + '</span></span>' +
      '<span style="display:flex;gap:6px;align-items:center">' +
        '<input id="set_' + esc(key) + '" type="number" min="0" step="1" value="' +
          esc(cfg[key] == null ? '' : cfg[key]) + '" style="width:84px;padding:7px 9px;text-align:right">' +
        '<button class="btn small neutral" data-act="save-setting" data-key="' + esc(key) + '"' +
          (S.adminSaving === key ? ' disabled' : '') + '>' + (S.adminSaving === key ? '…' : 'Save') + '</button>' +
      '</span>' +
    '</div>').join('');

  const userRows = S.adminUsers === null ? '' :
    !S.adminUsers.length ? '<div class="empty" style="padding:24px">No user found.</div>' :
    S.adminUsers.map(u =>
      '<div class="card">' +
        '<div class="row-item">' +
          '<div class="avatar">' + (u.profile_pic_url ? '<img src="' + esc(u.profile_pic_url) + '" alt="">' : '👤') + '</div>' +
          '<div class="info"><div class="name">@' + esc(u.username) + '</div>' +
            '<div class="meta">🪙 ' + fmt(u.coins) + ' · trust ' + esc(u.trust_score == null ? '—' : u.trust_score) +
            ' · ' + esc(u.role || 'user') + (u.is_banned ? ' · <span style="color:var(--danger)">BANNED</span>' : '') + '</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
          '<button class="btn small neutral" data-act="u-grant" data-u="' + esc(u.username) + '">' + esc(t('web.admin.grant')) + '</button>' +
          '<button class="btn small neutral" data-act="u-role" data-u="' + esc(u.username) + '">Role</button>' +
          '<button class="btn small danger-outline" data-act="u-ban" data-u="' + esc(u.username) + '" data-banned="' +
            (u.is_banned ? '1' : '0') + '">' + (u.is_banned ? 'Unban' : 'Ban') + '</button>' +
        '</div>' +
      '</div>').join('');

  return '<div class="screen">' +
    '<button class="btn small neutral" data-act="back" style="margin-bottom:14px">← Back</button>' +

    (mode === 'degraded'
      ? '<div class="banner warn"><b>Degraded (honor) mode.</b> Instagram API checks are off — completions are paid on trust and marked pending for audit. Follow and like still require a server-side start baseline, so the zero-engagement farm is still closed.' +
        (a.degraded_reason ? '<br>Reason: ' + esc(a.degraded_reason) : '') + '</div>'
      : '') +

    stats +

    '<div class="label">Verification mode</div>' +
    '<div class="card"><div class="row"><span class="l">' + esc(t('web.labels.current')) + '</span>' +
      '<span class="v" style="color:' + (mode === 'live' ? 'var(--success)' : 'var(--warning)') + '">' +
      (mode === 'live' ? '✅ live — API active' : '⚠️ ' + esc(mode)) + '</span></div></div>' +
    '<div style="display:flex;gap:8px;margin-top:10px">' +
      '<button class="btn small neutral" data-act="mode" data-mode="live"' + (mode === 'live' ? ' disabled' : '') + '>' + esc(t('web.admin.modeLive')) + '</button>' +
      '<button class="btn small neutral" data-act="mode" data-mode="degraded"' + (mode === 'degraded' ? ' disabled' : '') + '>' + esc(t('web.admin.modeDegraded')) + '</button>' +
    '</div>' +

    '<div class="label">Economy &amp; limits</div>' +
    '<div class="card">' + settingsRows + '</div>' +
    '<p class="hint">Slot cost = reward + house margin. Changes apply to new campaigns only; existing ones keep the rate locked at creation.</p>' +

    // ── Self-test ────────────────────────────────────────────────────────────
    // Every check runs the SAME code path production uses. A red line here is a real
    // outage, and it already caught one: the private-account check had silently
    // stopped working because its API call was still resolving over IPv6.
    '<div class="label">Self-test — every integration</div>' +
    '<p class="hint" style="margin-bottom:6px">IG_TOKENS samples up to 5 real user tokens, not yours, so one dead owner token does not read as an integration failure. Enter a username to test one account instead.</p>' +
    '<div style="display:flex;gap:8px">' +
      '<input id="adm_st_as" placeholder="optional: one username" value="' + esc(S.selfTestAs || '') + '" autocapitalize="none">' +
      '<button class="btn small neutral" data-act="selftest"' + (S.selfTesting ? ' disabled' : '') + '>' +
        (S.selfTesting ? 'Testing…' : '▶ Run') + '</button>' +
    '</div>' +
    (S.selfTest
      ? '<div class="card" style="margin-top:8px;font-size:13px">' +
          '<div style="font-weight:700;margin-bottom:8px">' +
            (S.selfTest.ok ? '✅ All checks passed' : '❌ Problems found') + '</div>' +
          (S.selfTest.checks || []).map(function (c) {
            return '<div class="row" style="align-items:flex-start;gap:8px">' +
              '<span class="l">' + (c.ok ? '✅' : '❌') + ' <code>' + esc(c.code) + '</code> ' + esc(c.name) + '</span>' +
              '<span style="text-align:end;max-width:52%;' + (c.ok ? 'color:var(--muted)' : 'color:var(--danger);font-weight:600') + '">' +
              esc(c.detail) + '</span></div>';
          }).join('') +
        '</div>'
      : '') +

    // ── Analytics ────────────────────────────────────────────────────────────
    '<div class="label">Analytics</div>' +
    '<button class="btn small neutral" data-act="analytics"' + (S.anaLoading ? ' disabled' : '') + '>' +
      (S.anaLoading ? 'Loading…' : '📊 Load analytics (30 days)') + '</button>' +
    (S.analytics ? analyticsHTML(S.analytics) : '') +

    // ── Task types ───────────────────────────────────────────────────────────
    // Disabling is enforced SERVER-side too, so an older app build cannot keep
    // creating campaigns of a retired type.
    '<div class="label">Task types (tap to enable / disable)</div>' +
    '<div class="chips">' +
      ['like_comment', 'full', 'comment', 'follow', 'like'].map(function (ty) {
        var off = (cfg.disabled_task_types || []).indexOf(ty) !== -1;
        return '<button class="chip' + (off ? '' : ' active') + '" data-act="toggle-type" data-t="' + esc(ty) + '">' +
          (off ? '🚫 ' : '✅ ') + esc(taskTypeLabel(ty)) + '</button>';
      }).join('') +
    '</div>' +
    '<div class="label">Daily cap per type (0 = unlimited)</div>' +
    '<div class="card">' +
      ['like_comment', 'full', 'comment', 'follow', 'like'].map(function (ty) {
        var v = (cfg.daily_cap_by_type || {})[ty] || 0;
        return '<div class="row"><span class="l">' + esc(taskTypeLabel(ty)) + '</span>' +
          '<input type="number" min="0" id="cap_' + esc(ty) + '" value="' + esc(String(v)) + '"' +
          ' style="width:90px;padding:8px;text-align:end">' +
          '<button class="btn small neutral" style="margin-inline-start:8px" data-act="save-cap" data-t="' + esc(ty) + '">Save</button></div>';
      }).join('') +
    '</div>' +

    // ── Messaging ────────────────────────────────────────────────────────────
    '<div class="label">Maintenance banner (empty = none)</div>' +
    '<textarea id="adm_maint" style="width:100%;min-height:52px;padding:10px" placeholder="Shown as a banner to every user">' + esc(cfg.maintenance_message || '') + '</textarea>' +
    '<button class="btn small neutral" style="margin-top:6px" data-act="save-maint">Save banner</button>' +

    '<div class="label">Announcement popup (empty = none)</div>' +
    '<textarea id="adm_ann" style="width:100%;min-height:52px;padding:10px" placeholder="Shown once when a user opens the app">' + esc(cfg.announcement_message || '') + '</textarea>' +
    '<input id="adm_ann_link" placeholder="Optional link (https://…)" value="' + esc(cfg.announcement_link || '') + '" style="margin-top:6px">' +
    '<div class="chips" style="margin-top:6px">' +
      ['both', 'web', 'mobile'].map(function (pf) {
        var on = (cfg.announcement_platform || 'both') === pf;
        return '<button class="chip' + (on ? ' active' : '') + '" data-act="ann-platform" data-p="' + pf + '">' +
          (pf === 'both' ? '📱+🌐 Both' : pf === 'web' ? '🌐 Web' : '📱 Mobile') + '</button>';
      }).join('') +
    '</div>' +
    '<button class="btn small neutral" style="margin-top:6px" data-act="save-ann">Save announcement</button>' +

    '<div class="label">Users</div>' +
    '<div style="display:flex;gap:8px">' +
      '<input id="adm_q" placeholder="Instagram username" value="' + esc(S.adminQuery) + '">' +
      '<button class="btn small neutral" data-act="admin-find">' + esc(t('web.admin.search')) + '</button>' +
    '</div>' +
    userRows +
  '</div>';
}

// ── admin actions ───────────────────────────────────────────────────────────
// One place that PATCHes settings and reloads, so every control behaves the same and
// the panel always redraws from what the server actually stored.
async function adminSave(patch) {
  try {
    await api.adminSettings(patch);
    S.admin = await api.adminStatus();
    uiToast(t('web.admin.settingSaved'), 'ok');
  } catch (e) { uiToast(e.message, 'err'); }
  render();
}

async function adminFind() {
  const box = document.querySelector('#adm_q');
  const q = box ? box.value.trim() : '';
  if (!q) return uiToast('Enter a username.', 'err');
  S.adminQuery = q;
  try {
    const res = await api.adminUsers(q);
    S.adminUsers = res.users || res || [];
  } catch (e) { S.adminUsers = []; uiToast(e.message, 'err'); }
  render();
}

async function adminGrant(username) {
  const r = await uiModal({ title: 'Grant coins', message: 'To @' + username + '. Negative amounts deduct.',
    fields: [{ name: 'amount', label: 'Amount', type: 'number' }], ok: 'Grant' });
  if (!r || !r.amount) return;
  try { await api.adminGrant(username, parseInt(r.amount, 10)); uiToast('Coins granted', 'ok'); adminFind(); }
  catch (e) { uiToast(e.message, 'err'); }
}

async function adminPromote(username) {
  const r = await uiModal({ title: 'Change role', message: 'One of: user, premium, owner.',
    fields: [{ name: 'role', label: 'Role', value: 'premium' }], ok: 'Apply' });
  if (!r || !r.role) return;
  try { await api.adminPromote(username, r.role); uiToast('Role updated', 'ok'); adminFind(); }
  catch (e) { uiToast(e.message, 'err'); }
}

async function adminBan(username, isBanned) {
  if (isBanned) {
    const ok = await uiConfirm('Unban @' + username + '?', 'They will be able to sign in and earn again.', { ok: 'Unban' });
    if (!ok) return;
    try { await api.adminBan(username, '', true); uiToast('Unbanned', 'ok'); adminFind(); }
    catch (e) { uiToast(e.message, 'err'); }
    return;
  }
  const r = await uiModal({ title: 'Ban @' + username, danger: true,
    message: 'The ban is recorded against their Instagram account ID and survives account deletion, so it cannot be shed by re-registering.',
    fields: [{ name: 'reason', label: 'Reason' }], ok: 'Ban' });
  if (!r || !r.reason) return uiToast('A reason is required to ban.', 'err');
  try { await api.adminBan(username, r.reason, false); uiToast('User banned', 'ok'); adminFind(); }
  catch (e) { uiToast(e.message, 'err'); }
}

async function adminMode(mode) {
  const ok = await uiConfirm('Switch to ' + mode + ' mode?',
    mode === 'degraded'
      ? 'Degraded mode stops Instagram API verification. Completions are paid on trust and flagged pending for later audit. Use only when the API is failing.'
      : 'Live mode restores API verification for all task types.',
    { ok: 'Switch', danger: mode === 'degraded' });
  if (!ok) return;
  try { await api.adminMode(mode, 'Manual: set from web admin'); uiToast('Mode set to ' + mode, 'ok'); loadAdmin(); }
  catch (e) { uiToast(e.message, 'err'); }
}

async function adminSaveSetting(key) {
  const el = document.querySelector('#set_' + key);
  if (!el) return;
  const val = parseInt(el.value, 10);
  if (isNaN(val) || val < 0) return uiToast('Must be a whole number, 0 or more.', 'err');
  S.adminSaving = key; render();
  try {
    const res = await api.adminSettings({ [key]: val });
    if (res && res.settings) S.admin = Object.assign({}, S.admin, { settings: res.settings });
    uiToast(key + ' → ' + val, 'ok');
  } catch (e) { uiToast(e.message, 'err'); }
  finally { S.adminSaving = ''; render(); }
}

// ── render ──────────────────────────────────────────────────────────────────
function render() {
  const app = document.getElementById('app');
  if (S.booting) { return; }

  if (!S.token) { app.innerHTML = viewLogin(); return; }

  const coins = S.me ? fmt(S.me.coins) : '—';
  const title = S.view === 'task' ? 'Task'
              : S.view === 'create' ? 'New campaign'
              : S.view === 'transactions' ? 'History'
              : S.view === 'admin' ? 'Admin'
              : S.tab === 'tasks' ? 'Tasks' : S.tab === 'grow' ? 'Grow' : 'Profile';

  let body;
  if (S.view === 'task') body = viewTask();
  else if (S.view === 'create') body = viewCreate();
  else if (S.view === 'transactions') body = viewTx();
  else if (S.view === 'admin') body = viewAdmin();
  else if (S.tab === 'tasks') body = viewFeed();
  else if (S.tab === 'grow') body = viewGrow();
  else body = viewProfile();

  const tab = (id, ico, lbl) =>
    '<button class="' + (S.tab === id && !S.view ? 'active' : '') + '" data-act="tab" data-tab="' + id + '">' +
    '<span class="ico">' + ico + '</span>' + lbl + '</button>';

  app.innerHTML =
    '<div class="header"><h1>' + esc(title) + '</h1><span class="pill">🪙 ' + coins + '</span></div>' +
    body +
    '<div class="tabbar">' + tab('tasks', '⚡', 'Tasks') + tab('grow', '📈', 'Grow') + tab('profile', '👤', 'Profile') + '</div>';
}


// ── events (single delegated listener) ──────────────────────────────────────
document.addEventListener('click', async ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  if (act === 'signin') return signIn();
  if (act === 'cancel-auth') { S.authPending = false; return render(); }
  if (act === 'signout') {
    const ok = await uiConfirm('Sign out?', 'You can sign back in with Instagram at any time.', { ok: 'Sign out' });
    if (ok) signOut();
    return;
  }
  if (act === 'tab') {
    S.tab = el.dataset.tab; S.view = null; S.task = null;
    if (S.tab === 'tasks' && S.tasks === null) loadTasks();
    if (S.tab === 'grow' && S.myTasks === null) loadMyTasks();
    return render();
  }
  if (act === 'back') {
    if (_timer) { clearInterval(_timer); _timer = null; }
    S.view = null; S.task = null; return render();
  }
  if (act === 'filter') { S.taskFilter = el.dataset.f; S.tasks = null; render(); return loadTasks(); }
  if (act === 'open-task') {
    const task = (S.tasks || []).find(x => String(x.id) === el.dataset.id);
    if (task) openTask(task);
    return;
  }
  if (act === 'open-ig') return openInInstagram();
  if (act === 'verify') return verifyTask();

  if (act === 'go-create') {
    S.view = 'create'; S._createType = 'follow';
    render();
    if (S.pricing === null) loadPricing().then(render).catch(() => {});
    return;
  }
  if (act === 'ctype') {
    S._createType = el.dataset.t;
    // Clear the chosen post when switching type: the previous pick may not make
    // sense for the new task type, and a stale id would be submitted silently.
    S._createMedia = null;
    render();
    if (S._createType !== 'follow' && S.posts === null) loadPosts();
    return;
  }
  if (act === 'cmedia') { S._createMedia = el.dataset.id; return render(); }
  // Language picker (buttons, not a <select>) — setLang also flips <html dir> for RTL,
  // and a full re-render is what actually swaps the strings: every view reads t() at build time.
  // Collapse after choosing, so the profile screen returns to its compact state.
  if (act === 'set-lang') { if (I18N.setLang(el.dataset.lang)) render(); return; }
  if (act === 'create') return createCampaign();
  if (act === 'camp') return campaignAction(el.dataset.id, el.dataset.do);

  if (act === 'go-tx') { S.view = 'transactions'; render(); return loadTx(); }
  if (act === 'go-admin') { S.view = 'admin'; render(); return loadAdmin(); }
  if (act === 'mode') return adminMode(el.dataset.mode);
  if (act === 'selftest') {
    const el2 = document.querySelector('#adm_st_as');
    S.selfTestAs = el2 ? el2.value.trim() : '';
    S.selfTesting = true; render();
    try { S.selfTest = await api.adminSelfTest(S.selfTestAs); }
    catch (e) { uiToast(e.message, 'err'); }
    S.selfTesting = false; return render();
  }
  if (act === 'analytics') {
    S.anaLoading = true; render();
    try { S.analytics = await api.adminAnalytics(30); }
    catch (e) { uiToast(e.message, 'err'); }
    S.anaLoading = false; return render();
  }
  if (act === 'toggle-type') {
    const cur = (S.admin.settings.disabled_task_types || []).slice();
    const i = cur.indexOf(el.dataset.t);
    if (i === -1) cur.push(el.dataset.t); else cur.splice(i, 1);
    return adminSave({ disabled_task_types: cur });
  }
  if (act === 'save-cap') {
    const ty = el.dataset.t;
    const inp = document.querySelector('#cap_' + ty);
    const caps = Object.assign({}, S.admin.settings.daily_cap_by_type || {});
    caps[ty] = parseInt(inp && inp.value, 10) || 0;
    return adminSave({ daily_cap_by_type: caps });
  }
  if (act === 'save-maint') {
    const inp = document.querySelector('#adm_maint');
    return adminSave({ maintenance_message: inp ? inp.value : '' });
  }
  if (act === 'ann-platform') return adminSave({ announcement_platform: el.dataset.p });
  if (act === 'save-ann') {
    const m = document.querySelector('#adm_ann');
    const l = document.querySelector('#adm_ann_link');
    return adminSave({ announcement_message: m ? m.value : '', announcement_link: l ? l.value : '' });
  }
  if (act === 'admin-find') return adminFind();
  if (act === 'save-setting') return adminSaveSetting(el.dataset.key);
  if (act === 'u-grant') return adminGrant(el.dataset.u);
  if (act === 'u-role') return adminPromote(el.dataset.u);
  if (act === 'u-ban') return adminBan(el.dataset.u, el.dataset.banned === '1');

  if (act === 'delete-account') {
    const ok = await uiConfirm('Delete your account?',
      'This removes your account and coin balance. Your Instagram ID is retained in ban/bonus history to prevent evasion. This cannot be undone.',
      { ok: 'Delete permanently', danger: true });
    if (!ok) return;
    try { await api.deleteAccount(); uiToast('Account deleted', 'ok'); signOut(); }
    catch (e) { uiToast(e.message, 'err'); }
  }
});

// ── boot ────────────────────────────────────────────────────────────────────
async function boot() {
  // Returning from an OAuth redirect: /auth/done sends the browser back here with ?sid=.
  const q = new URLSearchParams(location.search);
  const sid = q.get('sid');
  const oauthErr = q.get('error');

  // BOTH paths land here, including the popup — /auth/done redirects every `web_`
  // state to WEB_APP_URL and cannot tell a popup from a top-level window. So the
  // popup would boot a SECOND copy of the app, consume the single-use session
  // (the server deletes it on read), keep the token in its own localStorage, then
  // close — while the opener polled forever and timed out. That showed up as a
  // popup displaying a signed-out Profile and a main window stuck on
  // "Waiting for Instagram…".
  //
  // Detecting "am I the popup?" cannot rely on window.opener alone: Chrome severs
  // opener across a cross-origin navigation, so a window returning from instagram.com
  // frequently sees opener === null and would boot a full second app.
  //
  // sessionStorage is NOT a reliable discriminator either: a window opened with
  // window.open INHERITS A COPY of the opener's sessionStorage, so the popup also
  // sees _oauth_state and previously signed itself in — leaving the user staring at
  // a signed-in popup and a logged-out main tab.
  //
  // window.name is the signal that actually works. signIn() opens the popup with the
  // name 'ig_oauth', and window.name survives cross-origin navigation (unlike
  // window.opener, which Chrome severs). A normal tab has an empty window.name.
  const OAUTH_WIN_NAME = 'ig_oauth';
  const hasOpener = !!(window.opener && window.opener !== window);
  const isPopup = (sid || oauthErr) && window.name === OAUTH_WIN_NAME;

  if (isPopup) {
    // Best effort — opener may be null, in which case the opener's poll still
    // completes the sign-in on its own. This only makes it finish sooner.
    try {
      if (hasOpener) {
        window.opener.postMessage(
          { source: 'instabooster-oauth', sid: sid || null, error: oauthErr || null },
          location.origin
        );
      }
    } catch {}
    try { window.close(); } catch {}
    // close() only works on windows the script itself opened, and Chrome refuses
    // it once the window has navigated cross-origin. Render a terminal "you can
    // close this" state rather than a signed-out app the user might try to use.
    const host = document.getElementById('app');
    if (host) {
      host.innerHTML =
        '<div class="center">' +
          '<div style="font-size:38px;margin-bottom:10px">✅</div>' +
          '<p style="font-weight:600">' + esc(t('common.done')) + '</p>' +
          '<p class="hint" style="margin-top:6px">' + esc(t('web.task.waiting')) + '</p>' +
        '</div>';
    }
    return;
  }

  // We are the opener (or a top-level return): this sid is ours to consume.
  try { sessionStorage.removeItem('_oauth_state'); } catch {}

  if (sid || oauthErr) history.replaceState(null, '', location.pathname);

  S.token = lsGet('token');

  if (oauthErr) { S.booting = false; S.loginError = 'Instagram sign-in failed: ' + oauthErr; return render(); }

  if (sid) {
    S.booting = false; S.authPending = true; render();
    try {
      const r = await pollForToken(sid);
      if (r && r.ready && r.token) { await completeSignIn(r.token); return; }
      S.authPending = false;
      S.loginError = 'Sign-in session expired. Please try again.';
    } catch (e) { S.authPending = false; S.loginError = e.message; }
    return render();
  }

  S.booting = false;
  if (S.token) {
    render();
    await loadMe();
    if (!S.me) return;              // loadMe hit a 401 and signed us out
    loadPricing().catch(() => {});
    loadTasks();
  }
  render();
}

boot();
