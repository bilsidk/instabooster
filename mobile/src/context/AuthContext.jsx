import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { exchangeSessionForToken } from '../services/instagramAuth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleDeepLink = useCallback(async (url) => {
    console.log('[Auth] handleDeepLink url:', url);
    if (!url?.includes('viralboostnow.com/auth') && !url?.startsWith('com.instabooster://auth')) return false;
    const params = new URLSearchParams(url.split('?')[1]?.split('#')[0] || '');
    const error = params.get('error');
    if (error) { console.warn('[Auth] deep link error:', error); return false; }

    // The bounce carries a SESSION ID, not a token — the 2026-06-13 security pass
    // deliberately stopped putting the JWT in a redirect URL, where it would land in
    // browser history and server logs. This handler still demanded `token` and therefore
    // returned false on every real login, which presented as "the app opens on the login
    // screen and nothing happens". `token` is still read first for any old link in flight.
    let token = params.get('token');
    const sid = params.get('sid');
    if (!token && sid) {
      try {
        token = await exchangeSessionForToken(sid);
      } catch (err) {
        console.warn('[Auth] session exchange failed:', err.message);
        return false;
      }
    }
    console.log('[Auth] token:', token ? 'present' : 'missing', 'sid:', sid || 'none');
    if (!token) return false;
    try {
      await AsyncStorage.setItem('token', token);
      setToken(token);
      const data = await api.getMe();
      setUser(data.user);
      console.log('[Auth] login success:', data.user?.id);
      return true;
    } catch (err) {
      console.error('[Auth] handleDeepLink failed:', err.message);
      return false;
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        // Check if app was opened via deep link
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl && await handleDeepLink(initialUrl)) {
          setLoading(false);
          return;
        }

        const saved = await AsyncStorage.getItem('token');
        if (saved) {
          setToken(saved);
          try {
            const data = await api.getMe();
            setUser(data.user);
          } catch (err) {
            // A stored token the server no longer accepts — after a JWT_SECRET
            // rotation, or once it expires. Without this the app fell through to
            // the old login screen and the user was simply STUCK, since that
            // screen only works for Meta testers.
            //
            // Re-signing in is safe and lossless: the account key derives from the
            // device id, not the token, so the SAME account comes back with its
            // coins. Only genuine auth failures trigger it — a network error must
            // not discard a token that is still valid.
            const authFailed = /401|invalid|expired|unauthor/i.test(err?.message || '');
            if (!authFailed) throw err;
            await AsyncStorage.removeItem('token');
            const res = await api.deviceSignIn();
            if (res?.token) {
              await AsyncStorage.setItem('token', res.token);
              setToken(res.token);
              setUser(res.user);
            }
          }
        } else {
          // No token: sign in passwordlessly rather than showing a login screen.
          // Instagram OAuth only ever worked for TESTERS (both scopes sit at
          // Standard access), so for a real user a login screen is a dead end.
          // The server creates the account on first call from the device id.
          const res = await api.deviceSignIn();
          if (res?.token) {
            await AsyncStorage.setItem('token', res.token);
            setToken(res.token);
            setUser(res.user);
          }
        }
      } catch (err) {
        // A failure here leaves the app on the fallback screen rather than a blank
        // one. Deliberately does NOT clear a token that may still be valid — a
        // transient network error at launch must not sign the user out and, with
        // passwordless accounts, signing out is effectively losing the account.
        // Swallowed, not rethrown: this runs in an async IIFE, so a throw here is
        // an unhandled rejection that no one catches. The app falls through to the
        // fallback screen, which is the intended behaviour.
        console.warn('[Auth] bootstrap failed:', err?.message || err);
      } finally {
        setLoading(false);
      }
    })();

    // Handle deep link when app is already running
    const sub = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
    return () => sub.remove();
  }, [handleDeepLink]);

  const signIn = useCallback(async (jwtToken) => {
    await AsyncStorage.setItem('token', jwtToken);
    setToken(jwtToken);
    const data = await api.getMe();
    setUser(data.user);
    return data;
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const data = await api.getMe();
    setUser(data.user);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
