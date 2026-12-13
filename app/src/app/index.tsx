import { Redirect } from 'expo-router';

import { Shield } from '@/lib/shield';

export default function Index() {
  return <Redirect href={Shield.getFlag('onboarded') ? '/dashboard' : '/onboarding'} />;
}
