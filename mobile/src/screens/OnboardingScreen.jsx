import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Dimensions, Animated, StatusBar, Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useI18n } from '../context/I18nContext';
import { colors, borderRadius } from '../theme';

const { width } = Dimensions.get('window');
export const ONBOARDING_KEY = '@instabooster_onboarded';

const slides = (t) => [
  {
    id: '1',
    emoji: '📸',
    title: t('onboarding.slide1.title'),
    subtitle: t('onboarding.slide1.subtitle'),
    accent: '#E1306C',
    bg: 'rgba(225,48,108,0.08)',
  },
  {
    id: '2',
    emoji: '🪙',
    title: t('onboarding.slide2.title'),
    subtitle: t('onboarding.slide2.subtitle'),
    accent: '#F77737',
    bg: 'rgba(247,119,55,0.08)',
  },
  {
    id: '3',
    emoji: '🚀',
    title: t('onboarding.slide3.title'),
    subtitle: t('onboarding.slide3.subtitle'),
    accent: '#833AB4',
    bg: 'rgba(131,58,180,0.08)',
  },
  {
    id: '4',
    emoji: '🎁',
    title: t('onboarding.slide4.title'),
    subtitle: t('onboarding.slide4.subtitle'),
    accent: '#E1306C',
    bg: 'rgba(225,48,108,0.08)',
    isLast: true,
  },
];

export default function OnboardingScreen({ onDone }) {
  const { t } = useI18n();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const data = slides(t);

  const goNext = () => {
    if (currentIndex < data.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      handleDone();
    }
  };

  const handleDone = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    onDone();
  };

  const renderSlide = ({ item }) => (
    <View style={[styles.slide, { width }]}>
      <View style={[styles.iconContainer, { backgroundColor: item.bg, borderColor: item.accent + '44' }]}>
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>
      <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  );

  const current = data[currentIndex];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#07070D" />

      <TouchableOpacity style={styles.skip} onPress={handleDone}>
        <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
      </View>

      <Animated.FlatList
        ref={flatListRef}
        data={data}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
      />

      <View style={styles.dots}>
        {data.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({ inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp' });
          const opacity = scrollX.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' });
          return (
            <Animated.View
              key={i}
              style={[styles.dot, { width: dotWidth, opacity, backgroundColor: current.accent }]}
            />
          );
        })}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: current.accent }]}
          onPress={goNext}
          activeOpacity={0.85}
        >
          <Text style={styles.btnText}>
            {current.isLast ? t('onboarding.getStarted') : t('onboarding.next')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070D', alignItems: 'center' },
  skip: { position: 'absolute', top: 52, right: 24, zIndex: 10, padding: 8 },
  skipText: { fontSize: 14, color: '#555570', fontWeight: '500' },
  logoContainer: { marginTop: 64, marginBottom: 8 },
  logo: { width: 72, height: 72, resizeMode: 'contain' },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 20, paddingBottom: 40 },
  iconContainer: { width: 120, height: 120, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 32, borderWidth: 1.5 },
  emoji: { fontSize: 52 },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 14, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#9999BB', textAlign: 'center', lineHeight: 24, fontWeight: '300' },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 24 },
  dot: { height: 8, borderRadius: 99 },
  footer: { width: '100%', paddingHorizontal: 24, paddingBottom: 48 },
  btn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  btnText: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
});
