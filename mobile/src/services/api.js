import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';

/**
 * The hardware id (ANDROID_ID). Unlike getDeviceId's value, this survives a
 * reinstall and app-data clear, so the server keys the account on it and one
 * phone is one account. Best-effort: returns null on iOS/web or if it throws, and
 * the server falls back to the random device id.
 */
export async function getHardwareId() {
  try {
    const id = await DeviceInfo.getAndroidId();
    return typeof id === 'string' && id.length ? id : null;
  } catch { return null; }
}

/**
 * The device id. Since passwordless sign-in landed this is an IDENTITY, not just
 * an anti-cheat hint — the server derives the account key from it — so it has to
 * be unguessable and it has to persist.
 *
 * Math.random() was fine when this only fed device clustering. It is not fine for
 * an identity: it is not cryptographic, and two installs seeded closely together
 * can collide. getRandomValues comes from react-native-get-random-values, imported
 * at the top of index.js so the polyfill is installed before anything reads it.
 *
 * Length is 40 hex chars: comfortably past the server's 16-char minimum, and short
 * enough to sit in a header without thought.
 */
export async function getDeviceId() {
  let id = await AsyncStorage.getItem('_device_id');
  if (id) return id;

  const bytes = new Uint8Array(20);
  if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
    global.crypto.getRandomValues(bytes);
  } else {
    // Fallback only — a build without the polyfill should still work rather than
    // hard-fail, and this is still 160 bits of Math.random rather than one call.
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  id = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

  // Deliberately NOT wrapped in try/catch. If storage fails, the id would change on
  // every launch and the user would silently get a NEW ACCOUNT each time, losing
  // their coins with no error shown. Failing loudly is much better than that.
  await AsyncStorage.setItem('_device_id', id);
  return id;
}


// Read the host from config — never hardcode it. This was pinned to the old Railway URL
// while instagramAuth.js correctly used Config.API_URL, so after the move to Namecheap the
// login itself succeeded and then every authenticated call went to a host that no longer
// exists. Railway's 404 body uses `message`, not `error`, so it surfaced as a bare
// "Request failed (404)" with nothing pointing at the wrong host.
const BASE_URL = Config.API_URL;

async function request(method, path, body) {
  const token = await AsyncStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = {}; }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') throw new Error('Request timed out');
    if (err.message === 'Network request failed') throw new Error('Network error - check your connection');
    throw err;
  }
}

export const api = {
  getMe: () => request('GET', '/users/me'),
  deleteAccount: () => request('DELETE', '/users/me'),

  getMyPosts: () => request('GET', '/accounts/posts'),
  disconnectInstagram: () => request('POST', '/accounts/disconnect'),

  // Passwordless sign-in. Creates the account on first call, returns a token on
  // every call, so the app never shows a login screen.
  deviceSignIn: async (referral_code) => {
    const device_id = await getDeviceId();
    const hw_id = await getHardwareId();
    return request('POST', '/auth/device', { device_id, hw_id, referral_code });
  },

  // Bind the Instagram handle the WebView saw logged in. Best-effort from the
  // caller's view: a mismatch/taken is surfaced, anything else is swallowed so a
  // transient failure never blocks the task.
  bindHandle: (username) => request('POST', '/accounts/handle', { username }),

  // Follow-target accounts the owner can grow.
  listTargets:  () => request('GET', '/accounts/targets'),
  addTarget:    (handle) => request('POST', '/accounts/targets', { handle }),
  removeTarget: (id) => request('DELETE', `/accounts/targets/${id}`),

  // Retention re-check: which of my completions to re-verify, and the results.
  retentionDue:    () => request('GET', '/retention/due'),
  retentionReport: (results) => request('POST', '/retention/report', { results }),

  getTasks: (type) => request('GET', `/tasks${type ? `?type=${encodeURIComponent(type)}` : ''}`),
  getMyTasks: () => request('GET', '/tasks/my'),
  createTask: (data) => request('POST', '/tasks', data),
  getPricing: () => request('GET', '/tasks/pricing'),
  startTask: (taskId) => request('POST', `/tasks/${taskId}/start`),
  // `receipt` is the WebView observation (see services/webviewReceipt.js). Omitted
  // or null means "nothing conclusive was seen" — the server then falls through to
  // its own verification, never treating absence as a denial.
  verifyTask: async (taskId, started_at, receipt = null) => {
    const device_id = await getDeviceId();
    return request('POST', `/tasks/${taskId}/verify`, { started_at, device_id, receipt });
  },
  pauseCampaign: (id) => request('PATCH', `/tasks/${id}/pause`),
  resumeCampaign: (id) => request('PATCH', `/tasks/${id}/resume`),
  cancelCampaign: (id) => request('PATCH', `/tasks/${id}/cancel`),

  getTransactions: (offset = 0) => request('GET', `/transactions?limit=50&offset=${offset}`),

  getAdminStatus: () => request('GET', '/admin/status'),
  updateAdminSettings: (data) => request('PATCH', '/admin/settings', data),
  setAdminMode: (mode, reason) => request('POST', '/admin/mode', { mode, reason }),
  promoteUser: (username, role) => request('POST', '/admin/promote', { username, role }),
  grantCoins: (username, amount) => request('POST', '/admin/grant-coins', { username, amount }),
  searchUsers: (username) => request('GET', `/admin/users?username=${encodeURIComponent(username)}`),
  banUser: (username, reason, unban = false) => request('POST', '/admin/ban', { username, reason, unban }),
};

export default api;