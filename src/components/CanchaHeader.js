import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function CanchaHeader({ rightText = 'UTR · Deportes' }) {
  return (
    <View style={styles.header}>
      <Text style={styles.logo}>cancha</Text>
      <Text style={styles.rightLabel} numberOfLines={1}>
        {rightText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e6e4f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontSize: 22,
    fontWeight: '800',
    color: '#493db3',
    letterSpacing: -0.5,
  },
  rightLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b6b7b',
    maxWidth: '60%',
  },
});