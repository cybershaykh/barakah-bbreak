import { router } from 'expo-router';

import { PermissionsChecklist, usePermissionsLive } from '@/components/PermissionsChecklist';
import { Body, Button, Screen, Title } from '@/components/ui';
import { colors } from '@/theme';

export default function Permissions() {
  const { perms, refresh } = usePermissionsLive();

  return (
    <Screen showBack footer={<Button label="Done" onPress={() => router.back()} />}>
      <Title>Shield permissions</Title>
      <Body style={{ color: colors.muted }}>
        BarakahBreak only checks which app is in front—never what is on your screen. Everything stays on your phone.
      </Body>
      <PermissionsChecklist perms={perms} onRefresh={refresh} />
    </Screen>
  );
}
