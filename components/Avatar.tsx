import { Image, View, Text, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

type Props = { uri?: string; size?: number; fallback?: string };

export function Avatar({ uri, size = 40, fallback }: Props) {
  const dim = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} style={[styles.img, dim]} />;
  }
  return (
    <View style={[styles.fallback, dim]}>
      <Text style={[styles.fallbackText, { fontSize: size * 0.4 }]}>
        {(fallback ?? '?').slice(0, 1).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  img: { backgroundColor: colors.surface },
  fallback: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: { color: colors.inkMuted, fontWeight: '600' },
});
