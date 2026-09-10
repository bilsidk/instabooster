import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  initI18n, setLanguage, getCurrentLanguage, addLanguageListener,
  t as rawT, SUPPORTED_LANGUAGES, LOCALES,
} from '../i18n';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(getCurrentLanguage());

  useEffect(() => {
    initI18n().then(() => setLocaleState(getCurrentLanguage()));
    const remove = addLanguageListener((lang) => setLocaleState(lang));
    return remove;
  }, []);

  const setLocale = (code) => setLanguage(code);

  const t = (key, vars) => rawT(key, vars);

  const isRTL = SUPPORTED_LANGUAGES[locale]?.rtl || false;

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, isRTL, SUPPORTED_LANGUAGES, LOCALES }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
