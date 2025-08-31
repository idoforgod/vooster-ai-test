'use client';

import { AppHeader } from './AppHeader';
import { TopTabNavigation } from './TopTabNavigation';
import { BottomNavigation } from './BottomNavigation';
import { FloatingActionButton } from './FloatingActionButton';

export function AppNavigation() {
  return (
    <>
      <AppHeader />
      <TopTabNavigation />
      <BottomNavigation />
      <FloatingActionButton />
    </>
  );
}
