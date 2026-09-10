import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView } from 'react-native';
import { useI18n } from '../context/I18nContext';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { colors, borderRadius, spacing } from '../theme';

export default function LanguagePicker() {
  const { locale, setLocale, t } = useI18n();
  const [visible, setVisible] = useState(false);

  const current = SUPPORTED_LANGUAGES[locale] || SUPPORTED_LANGUAGES.en;

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setVisible(true)}>
        <Text style={styles.flag}>{current.flag}</Text>
        <Text style={styles.triggerText}>{current.nativeName}</Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{t('language.select')}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
                <TouchableOpacity
                  key={code}
                  style={[styles.option, locale === code && styles.optionActive]}
                  onPress={() => { setLocale(code); setVisible(false); }}
                >
                  <Text style={styles.flag}>{lang.flag}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionText, locale === code && styles.optionTextActive]}>
                      {lang.nativeName}
                    </Text>
                    <Text style={styles.optionSub}>{lang.name}</Text>
                  </View>
                  {locale === code && <Text style={styles.check}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 12, paddingHorizontal: spacing.lg,
  },
  flag: { fontSize: 20 },
  triggerText: { color: colors.text, fontSize: 15, fontWeight: '500', flex: 1 },
  arrow: { color: colors.textSecondary, fontSize: 8 },
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingTop: 20, paddingBottom: 40, paddingHorizontal: 24, maxHeight: '70%',
  },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
    paddingHorizontal: 12, borderRadius: borderRadius.md, marginBottom: 2,
  },
  optionActive: { backgroundColor: colors.bgElevated },
  optionText: { color: colors.text, fontSize: 15, fontWeight: '500' },
  optionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 1 },
  optionTextActive: { color: colors.primary },
  check: { color: colors.primary, fontSize: 16, fontWeight: '700' },
});
