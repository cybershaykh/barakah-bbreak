import { router } from 'expo-router';
import type { ReactNode } from 'react';
import type { StyleProp } from 'react-native';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, type } from '@/theme';

export function Screen({
  children,
  footer,
  showBack,
  onBack,
}: {
  children: ReactNode;
  footer?: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const handleBack = onBack ?? (() => router.back());
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {showBack ? (
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={12}
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
        ) : null}
        {children}
      </ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

/** Screen heading. `step` is shown only where the screen really is part of a sequence. */
export function Title({ children, step }: { children: ReactNode; step?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {step ? <Text style={[type.small, { marginBottom: 8 }]}>{step}</Text> : null}
      <Text style={type.title}>{children}</Text>
    </View>
  );
}

export function Body({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.body, style]}>{children}</Text>;
}

export function Rule({ style }: { style?: ViewStyle }) {
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.rule }, style]} />;
}

export function DurationPills({
  options,
  value,
  onChange,
  disabled,
}: {
  options: readonly number[];
  value: number;
  onChange: (minutes: number) => void;
  disabled?: boolean;
}) {
  return (
    <View style={[styles.pillRow, disabled && { opacity: 0.55 }]}>
      {options.map((mins) => {
        const active = mins === value;
        return (
          <Pressable
            key={mins}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => onChange(mins)}
            style={({ pressed }) => [
              styles.pill,
              active && styles.pillActive,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={[styles.pillText, active && styles.pillTextActive]}>{mins} min</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'quiet';
  disabled?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => [
        primary ? styles.primary : styles.quiet,
        disabled && { opacity: 0.35 },
        pressed && { opacity: 0.85 },
        focused && styles.focus,
      ]}
    >
      <Text style={[styles.buttonText, primary && { color: colors.paper }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 14, paddingVertical: 4 },
  backText: { fontFamily: fonts.uiMedium, fontSize: 15, color: colors.muted },
  footer: { paddingHorizontal: 24, paddingBottom: 16, paddingTop: 8, gap: 6 },
  primary: { backgroundColor: colors.ink, borderRadius: 999, paddingVertical: 17, alignItems: 'center' },
  quiet: { paddingVertical: 12, alignItems: 'center' },
  focus: { outlineWidth: 2, outlineColor: colors.gold, outlineStyle: 'solid' } as ViewStyle,
  buttonText: { fontFamily: fonts.uiMedium, fontSize: 16, color: colors.ink },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.paper,
  },
  pillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  pillText: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.ink },
  pillTextActive: { color: colors.paper },
});
