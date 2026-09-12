import { Platform, NativeModules, I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SUPPORTED_LANGUAGES = {
  en:      { name: 'English',               nativeName: 'English',          rtl: false, flag: '🇬🇧' },
  ar:      { name: 'Arabic',                nativeName: 'العربية',           rtl: true,  flag: '🇸🇦' },
  fr:      { name: 'French',                nativeName: 'Français',          rtl: false, flag: '🇫🇷' },
  es:      { name: 'Spanish',               nativeName: 'Español',           rtl: false, flag: '🇪🇸' },
  pt:      { name: 'Portuguese',            nativeName: 'Português',         rtl: false, flag: '🇧🇷' },
  tr:      { name: 'Turkish',               nativeName: 'Türkçe',            rtl: false, flag: '🇹🇷' },
  id:      { name: 'Indonesian',            nativeName: 'Bahasa Indonesia',  rtl: false, flag: '🇮🇩' },
  hi:      { name: 'Hindi',                 nativeName: 'हिन्दी',              rtl: false, flag: '🇮🇳' },
  ru:      { name: 'Russian',               nativeName: 'Русский',           rtl: false, flag: '🇷🇺' },
  de:      { name: 'German',                nativeName: 'Deutsch',           rtl: false, flag: '🇩🇪' },
  'zh-CN': { name: 'Chinese (Simplified)',  nativeName: '简体中文',            rtl: false, flag: '🇨🇳' },
  'zh-TW': { name: 'Chinese (Traditional)', nativeName: '繁體中文',            rtl: false, flag: '🇹🇼' },
  bn:      { name: 'Bengali',               nativeName: 'বাংলা',              rtl: false, flag: '🇧🇩' },
  ja:      { name: 'Japanese',              nativeName: '日本語',              rtl: false, flag: '🇯🇵' },
  ko:      { name: 'Korean',                nativeName: '한국어',              rtl: false, flag: '🇰🇷' },
};

const translations = {
  en:      require('./locales/en').default,
  ar:      require('./locales/ar').default,
  fr:      require('./locales/fr').default,
  es:      require('./locales/es').default,
  pt:      require('./locales/pt').default,
  tr:      require('./locales/tr').default,
  id:      require('./locales/id').default,
  hi:      require('./locales/hi').default,
  ru:      require('./locales/ru').default,
  de:      require('./locales/de').default,
  'zh-CN': require('./locales/zh-CN').default,
  'zh-TW': require('./locales/zh-TW').default,
  bn:      require('./locales/bn').default,
  ja:      require('./locales/ja').default,
  ko:      require('./locales/ko').default,
};

// Deliberately still says instagrowth after the InstaBooster rename. This is a
// STORAGE key, not a brand string: changing it orphans the saved value and every
// existing user silently reverts to device-detected language on next launch.
// The user never sees it. Renaming it would be a cosmetic change with a real cost.
const STORAGE_KEY = '@instagrowth_language';
const DEFAULT_LANG = 'en';

let currentLang = DEFAULT_LANG;
let currentTranslations = translations[DEFAULT_LANG];
let listeners = [];

/**
 * Read the device language.
 *
 * WHY SO MANY SOURCES: on Android `NativeModules.I18nManager.localeIdentifier` is
 * frequently **undefined** — it is not a documented API and several OEM/RN
 * versions simply do not populate it. When that happened this function returned
 * English AND initI18n persisted "en" to storage, so the user was pinned to
 * English permanently, even after changing their phone's language. The
 * translations were all correct; nothing ever asked for them.
 *
 * Intl is checked first because it is a real, stable platform API (Hermes ships
 * with it), and the NativeModules paths are kept only as fallbacks.
 */
function detectDeviceLanguage() {
  try {
    let raw = null;

    // 1. Intl — works on both platforms, no native module required.
    try {
      const resolved = Intl.DateTimeFormat().resolvedOptions().locale;
      if (resolved && resolved !== 'en-US-u-va-posix') raw = resolved;
    } catch (_) { /* Intl unavailable on very old JSC builds */ }

    // 2. Platform-specific native settings.
    if (!raw) {
      raw = Platform.OS === 'ios'
        ? NativeModules.SettingsManager?.settings?.AppleLocale ||
          NativeModules.SettingsManager?.settings?.AppleLanguages?.[0]
        : NativeModules.I18nManager?.localeIdentifier;
    }

    if (!raw) return DEFAULT_LANG;
    const tag = raw.replace('_', '-');
    const lang = tag.split('-')[0];
    if (translations[tag]) return tag;
    // Chinese must be resolved BEFORE the bare-language fallback. There is no `zh`
    // locale, so reaching `translations[lang]` first would miss and drop zh-Hans /
    // zh-Hant users to English. Hant/MO are matched too — a Traditional-script tag
    // without a TW/HK region is still Traditional.
    if (lang === 'zh') {
      return /TW|HK|MO|Hant/i.test(tag) ? 'zh-TW' : 'zh-CN';
    }
    if (translations[lang]) return lang;
  } catch {}
  return DEFAULT_LANG;
}

const USER_CHOSE_KEY = STORAGE_KEY + '_explicit';
const MIGRATED_KEY   = STORAGE_KEY + '_migrated_v2';

export async function initI18n() {
  try {
    let saved = await AsyncStorage.getItem(STORAGE_KEY);

    // ONE-TIME MIGRATION. The previous version persisted DETECTED languages, so
    // installs that mis-detected have "en" saved and would never re-detect — the
    // fix above would never reach them. A stored value with no explicit-choice
    // marker came from that old code path, so drop it and detect again. A real
    // pick from the language screen sets the marker and is left alone.
    // Guarded so it runs at most ONCE per install. Without the guard a user who
    // had genuinely chosen a language before this version (and so has no marker)
    // would be reset on every single launch, which is far worse than the bug.
    const migrated = await AsyncStorage.getItem(MIGRATED_KEY);
    if (!migrated) {
      await AsyncStorage.setItem(MIGRATED_KEY, '1');
      const explicit = await AsyncStorage.getItem(USER_CHOSE_KEY);
      if (saved && !explicit) {
        await AsyncStorage.removeItem(STORAGE_KEY);
        saved = null;
      }
    }
    const lang = saved && translations[saved] ? saved : detectDeviceLanguage();
    await setLanguage(lang, false);
    // Deliberately NOT persisting a *detected* language. Doing so froze the
    // fallback: if detection failed once, "en" was written to storage and every
    // later launch used it without re-detecting, so the app stayed English even
    // after the user changed their phone's language. Only setLanguage() called
    // from the picker persists — an explicit choice, which should be sticky.
  } catch {}
}

export async function setLanguage(lang, persist = true) {
  if (!translations[lang]) lang = DEFAULT_LANG;
  currentLang = lang;
  currentTranslations = translations[lang];
  const isRTL = SUPPORTED_LANGUAGES[lang]?.rtl || false;
  if (I18nManager.isRTL !== isRTL) I18nManager.forceRTL(isRTL);
  if (persist) {
    await AsyncStorage.setItem(STORAGE_KEY, lang);
    await AsyncStorage.setItem(USER_CHOSE_KEY, '1');   // a real user choice
  }
  listeners.forEach(fn => fn(lang));
}

export function getCurrentLanguage() { return currentLang; }
export function isRTL() { return SUPPORTED_LANGUAGES[currentLang]?.rtl || false; }

export function addLanguageListener(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(l => l !== fn); };
}

export function t(key, vars = {}) {
  const keys = key.split('.');
  const resolve = (obj) => keys.reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), obj);
  let value = resolve(currentTranslations) || resolve(translations[DEFAULT_LANG]) || key;
  if (typeof value === 'string' && Object.keys(vars).length)
    value = value.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return value;
}

export { translations as LOCALES, DEFAULT_LANG as FALLBACK_LOCALE };
