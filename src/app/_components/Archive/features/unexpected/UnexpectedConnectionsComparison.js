'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import styles from '@app/_assets/archive/unexpected.module.css';
import TypewriterMessage from '@/app/_components/chat/TypewriterMessage';
import Linkify from '@/app/_components/chat/Linkify';
import { getCachedComparison, getPairKey, requestComparison } from './comparisonCache';
import { trackUnexpectedConnectionsRefresh } from '@/app/_helpers/analytics/gtag';

const initialState = {
  status: 'idle',
  data: null,
  error: null,
  instant: false,
};

// A pair already written during this visit shows its text at once, without
// the writing animation (coming back from one of its images)
function getStateForPair(payload) {
  const cached = getCachedComparison(getPairKey(payload));
  return cached ? { status: 'success', data: cached, error: null, instant: true } : initialState;
}

function RefreshIcon() {
  return (
    <svg width="9" height="10" viewBox="0 0 9 10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4.85948 2.04346C3.1883 1.53702 1.42299 2.48123 0.916546 4.15241C0.410106 5.82359 1.35432 7.5889 3.0255 8.09534C4.69668 8.60178 6.46199 7.65757 6.96843 5.98639C7.15266 5.37846 7.14493 4.75807 6.98006 4.19036" stroke="currentColor" strokeWidth="0.8"/>
      <path d="M3.36899 0.455954L4.85396 2.04321L3.1723 3.46778" stroke="currentColor" strokeWidth="0.8"/>
    </svg>
  );
}

export default function UnexpectedConnectionsComparison({ comparisonPayload }) {
  const router = useRouter();
  const [{ status, data, error, instant }, setState] = useState(() => getStateForPair(comparisonPayload));
  // Refresh draws a new pair on the server (router.refresh). It stays
  // available while the text is still being written, and is disabled only
  // until the new pair arrives, so repeated clicks do not stack requests.
  const [isRefreshing, startRefresh] = useTransition();

  useEffect(() => {
    const key = getPairKey(comparisonPayload);
    if (!key) {
      return undefined;
    }

    const cached = getCachedComparison(key);
    if (cached) {
      setState({ status: 'success', data: cached, error: null, instant: true });
      return undefined;
    }

    // Only the current pair may update the text: an answer for a pair the
    // visitor has refreshed away from is ignored (and its request aborted
    // by the cache as soon as the new pair asks for its own)
    let isCurrent = true;
    setState({ status: 'loading', data: null, error: null, instant: false });

    requestComparison(key, comparisonPayload)
      .then((text) => {
        if (isCurrent) {
          setState({ status: 'success', data: text, error: null, instant: false });
        }
      })
      .catch((fetchError) => {
        if (!isCurrent || fetchError?.name === 'AbortError') {
          return;
        }
        setState({
          status: 'error',
          data: null,
          error: fetchError?.message ?? 'Failed to load comparison.',
          instant: false,
        });
      });

    return () => {
      isCurrent = false;
    };
  }, [comparisonPayload]);

  const targetText = useMemo(() => {
    if (status === 'success' && data) {
      return data;
    }

    if (status === 'error') {
      return error ?? 'Failed to load comparison.';
    }

    return '';
  }, [status, data, error]);

  const isLoading = status === 'idle' || status === 'loading';

  const shouldRender =
    status === 'loading' ||
    status === 'error' ||
    (status === 'success' && Boolean(data));

  if (!shouldRender) {
    return null;
  }

  return (
    <>
      <div className={`${styles.unexpectedConnectionsItem} ${styles.unexpectedConnectionsComparisonItem}`}>
        <div
          className={styles.unexpectedConnectionsAnalysis}
          aria-live="polite"
          role={status === 'error' ? 'alert' : undefined}
        >
          <p>
            {instant ? (
              <Linkify>{targetText}</Linkify>
            ) : (
              <TypewriterMessage
                text={targetText}
                isLoading={isLoading}
                typingSpeed={20}
                loadingSpeed={420}
              />
            )}
          </p>
        </div>
      </div>
      <button
        type="button"
        className={styles.unexpectedConnectionsRefreshBtn}
        disabled={isRefreshing}
        aria-busy={isRefreshing}
        onClick={() => {
          trackUnexpectedConnectionsRefresh();
          startRefresh(() => router.refresh());
        }}
        aria-label="Refresh"
      >
        <RefreshIcon />
        <span>Refresh</span>
      </button>
    </>
  );
}
