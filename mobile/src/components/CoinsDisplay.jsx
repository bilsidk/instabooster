import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';

export default function CoinsDisplay({ coins, size = 'md' }) {
  const coinSize = size === 'lg' ? 22 : 14;
  const textSize = size === 'lg' ? 22 : 15;
  return (
    <View style={styles.container}>
      <View style={[styles.coinIcon, { width: coinSize + 4, height: coinSize + 4, borderRadius: (coinSize + 4) / 2 }]}>
        <Text style={[styles.coinSymbol, { fontSize: coinSize * 0.6 }]}>$</Text>
      </View>
      <Text style={[styles.amount, { fontSize: textSize }]}>{coins ?? 0}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  coinIcon: {
    backgroundColor: colors.gold, justifyContent: 'center', alignItems: 'center',
  },
  coinSymbol: { color: '#000', fontWeight: '900' },
  amount: { color: colors.gold, fontWeight: '700' },
});