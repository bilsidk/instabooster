import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import LoadingOverlay from '../components/LoadingOverlay';
import LanguagePicker from '../components/LanguagePicker';
import api from '../services/api';
import { colors, borderRadius } from '../theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);

  /**
   * This screen is now a RECOVERY screen, not a login.
   *
   * Accounts are passwordless and derived from the device, so there is nothing to
   * log in to and no way to "switch account" — one device is one account. Reaching
   * here means the silent sign-in at launch failed (server down, no network), so
   * the only useful action is to try again.
   *
   * The Instagram OAuth button that used to live here was a DEAD END: both scopes
   * sit at Standard access, so it only ever worked for Meta testers. A real user
   * tapped it, got nowhere, and had no other option on the screen.
   */
  const handleRetry = async () => {
    setLoading(true);
    try {
      const res = await api.deviceSignIn();
      if (res?.token) await signIn(res.token);
    } catch (err) {
      Alert.alert(t('login.failed'), err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <Text style={styles.title}>{t('login.title')}</Text>
        <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
      </View>

      <View style={styles.bottomSection}>
        <TouchableOpacity style={styles.button} onPress={handleRetry} disabled={loading} activeOpacity={0.9}>
          <Text style={styles.buttonText}>{t('login.signIn')}</Text>
        </TouchableOpacity>
        <Text style={styles.disclaimer}>{t('login.disclaimer')}</Text>
        <LanguagePicker />
      </View>

      <LoadingOverlay visible={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: colors.bg,
    justifyContent: 'space-between', paddingHorizontal: 32,
    paddingTop: 100, paddingBottom: 48,
  },
  topSection: { alignItems: 'center' },
  logo: { width: 140, height: 140, marginBottom: 28, resizeMode: 'contain' },
  title: { color: colors.text, fontSize: 32, fontWeight: '700', letterSpacing: 0.5 },
  subtitle: { color: colors.textSecondary, fontSize: 15, marginTop: 8 },
  bottomSection: { width: '100%', alignItems: 'center' },
  button: {
    backgroundColor: colors.primary, paddingVertical: 14,
    borderRadius: borderRadius.md, width: '100%', alignItems: 'center',
    elevation: 3,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  disclaimer: { color: colors.textSecondary, fontSize: 12, marginTop: 20, textAlign: 'center' },
});
