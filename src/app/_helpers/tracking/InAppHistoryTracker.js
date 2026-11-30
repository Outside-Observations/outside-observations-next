'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

import { recordInAppNavigation } from './inAppHistory';

// Mounted once in the root layout: feeds inAppHistory with every route.
export default function InAppHistoryTracker() {
  const pathname = usePathname();

  useEffect(() => {
    recordInAppNavigation(pathname);
  }, [pathname]);

  return null;
}
