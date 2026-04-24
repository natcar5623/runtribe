import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, spacing, radius } from '../lib/theme';

type PostType = 'run_recap' | 'photo' | 'milestone' | 'text';

const postTypes: { key: PostType; label: string; emoji: string }[] = [
  { key: 'run_recap', label: 'Run recap', emoji: '👟' },
  { key: 'photo', label: 'Photo', emoji: '📸' },
  { key: 'milestone', label: 'Milestone', emoji: '🏆' },
  { key: 'text', label: 'Thoughts', emoji: '💭' },
];

export function PostScreen() {
  const [type, setType] = useState<PostType>('run_recap');
  const [body, setBody] = useState('');
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');

  const canShare = body.trim().length > 0 || (type === 'run_recap' && distance.length > 0);

  const onShare = () => {
    Alert.alert('Shared (stub)', 'Real Supabase persistence lands week 3.');
    setBody('');
    setDistance('');
    setDuration('');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScreenHeader title="New post" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.section}>Type</Text>
        <View style={styles.typeRow}>
          {postTypes.map((t) => {
            const active = type === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setType(t.key)}
                style={[styles.typeChip, active && styles.typeChipActive]}
              >
                <Text style={styles.typeEmoji}>{t.emoji}</Text>
                <Text style={[styles.typeLabel, active && styles.typeLabelActive]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {type === 'run_recap' && (
          <>
            <Text style={styles.section}>Run details</Text>
            <View style={styles.row}>
              <View style={styles.rowItem}>
                <Text style={styles.fieldLabel}>Distance (mi)</Text>
                <TextInput
                  value={distance}
                  onChangeText={setDistance}
                  keyboardType="decimal-pad"
                  style={styles.input}
                  placeholder="5.0"
                  placeholderTextColor={colors.inkLight}
                />
              </View>
              <View style={styles.rowItem}>
                <Text style={styles.fieldLabel}>Duration (mm:ss)</Text>
                <TextInput
                  value={duration}
                  onChangeText={setDuration}
                  style={styles.input}
                  placeholder="42:30"
                  placeholderTextColor={colors.inkLight}
                />
              </View>
            </View>
          </>
        )}

        <Text style={styles.section}>What happened?</Text>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Tell your tribe about it…"
          placeholderTextColor={colors.inkLight}
          multiline
          style={styles.textarea}
        />
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton label="Share" onPress={onShare} disabled={!canShare} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  section: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  typeRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  typeChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeEmoji: { fontSize: 14 },
  typeLabel: { fontSize: 14, color: colors.ink, fontWeight: '600' },
  typeLabelActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: spacing.md },
  rowItem: { flex: 1 },
  fieldLabel: { fontSize: 12, color: colors.inkMuted, fontWeight: '600', marginBottom: 4 },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.ink,
  },
  textarea: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  footer: { padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
});
