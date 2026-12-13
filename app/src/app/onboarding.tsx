import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Arch } from '@/components/Arch';
import { PermissionsChecklist, usePermissionsLive } from '@/components/PermissionsChecklist';
import { Body, Button, Screen, Title } from '@/components/ui';
import { colors, fonts, type } from '@/theme';

export default function Onboarding() {
  const [step, setStep] = useState<'welcome' | 'permissions'>('welcome');
  const { perms, refresh } = usePermissionsLive();

  if (step === 'welcome') {
    return (
      <Screen footer={<Button label="Set up my pauses" onPress={() => setStep('permissions')} />}>
        <View style={styles.hero}>
          <Arch width={210}>
            <Text style={styles.wordmark}>بَرَكَة</Text>
            <Text style={styles.wordmarkLatin}>BarakahBreak</Text>
          </Arch>
        </View>
        <Text style={[type.title, styles.centered]}>A pause before the scroll</Text>
        <Body style={[styles.centered, { color: colors.muted, marginTop: 10 }]}>
          Turn autopilot scrolling into a moment of barakah. When you open an app you chose, BarakahBreak gives you five
          seconds with a verse or a hadith. Then you decide: put the phone down, or carry on for a few mindful minutes.
        </Body>
      </Screen>
    );
  }

  const ready = perms.accessibility && perms.overlay;
  return (
    <Screen
      showBack
      onBack={() => setStep('welcome')}
      footer={
        <>
          <Button label="Choose my apps" disabled={!ready} onPress={() => router.push('/apps?setup=1')} />
          {!ready ? (
            <Button label="Continue without shield for now" variant="quiet" onPress={() => router.push('/apps?setup=1')} />
          ) : null}
        </>
      }
    >
      <Title step="Step 1 of 3">Two quick permissions</Title>
      <Body style={{ color: colors.muted }}>
        BarakahBreak only learns which app is in front, never what's on your screen. Everything stays on your phone.
      </Body>
      <PermissionsChecklist perms={perms} onRefresh={refresh} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 12, marginBottom: 28 },
  wordmark: { fontFamily: fonts.scripture, fontSize: 52, lineHeight: 92, color: colors.ink },
  wordmarkLatin: { fontFamily: fonts.ui, fontSize: 14, color: colors.gold, letterSpacing: 1 },
  centered: { textAlign: 'center' },
});
