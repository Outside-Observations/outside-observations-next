'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { getPreviousPathname } from '@/app/_helpers/tracking/inAppHistory';
import styles from '@app/_assets/writings/writings-article.module.css';

function getLabel(previousPathname) {
  if (!previousPathname || previousPathname === '/writings') return 'Return to Editorial';
  if (previousPathname.startsWith('/archive')) return 'Return to Archive';
  return 'Back';
}

/**
 * Way back from an Editorial article, on the same row as the archive
 * toolbar. Coming from a page of the site (the Editorial list, the archive
 * search, the home…), it steps back in the history, which restores that
 * page and its scroll position. Landing straight on the article (shared
 * link), it opens the Editorial list.
 */
export default function WritingsBackButton() {
  const router = useRouter();
  const [previousPathname, setPreviousPathname] = useState(null);

  // Read after mount: the server cannot know where the visitor came from
  useEffect(() => {
    setPreviousPathname(getPreviousPathname());
  }, []);

  const handleClick = () => {
    if (previousPathname) {
      router.back();
    } else {
      router.push('/writings');
    }
  };

  return (
    <button type="button" className={styles.backButton} onClick={handleClick}>
      {getLabel(previousPathname)}
    </button>
  );
}
