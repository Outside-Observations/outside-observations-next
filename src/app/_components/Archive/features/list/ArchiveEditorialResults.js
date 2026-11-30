'use client';

import Link from 'next/link';

import { formatArticleDate } from '@/app/_components/Writings/WritingArticleBody';
import styles from '@app/_assets/archive/archive-editorial-results.module.css';

/**
 * Editorial articles matched by the header search, shown as their own
 * labelled block at the top of the archive results. When archive entries
 * follow, an "Archive" label separates the two sources. `standalone` is
 * for the empty state, outside the grid, where it needs the grid's inset.
 */
export default function ArchiveEditorialResults({ articles, showArchiveLabel, standalone }) {
  if (!Array.isArray(articles) || articles.length === 0) {
    return null;
  }

  return (
    <section
      className={`${styles.editorialResults} ${standalone ? styles.editorialResultsStandalone : ''}`}
      aria-label="Editorial results"
    >
      <p className={styles.editorialResultsLabel}>Editorial ({articles.length})</p>
      <ul className={styles.editorialResultsList}>
        {articles.map((article) => (
          <li key={article._id}>
            <Link href={`/writings/${article.slug}`} className={styles.editorialResultsRow}>
              <span className={`${styles.editorialResultsCell} ${styles.editorialResultsDate}`}>
                <span className={styles.editorialResultsFullDate}>
                  {formatArticleDate(article.publishedAt)}
                </span>
                <span className={styles.editorialResultsYear}>
                  {article.publishedAt?.slice(0, 4)}
                </span>
              </span>
              <span className={`${styles.editorialResultsCell} ${styles.editorialResultsTitle}`}>
                {article.title}
              </span>
              <span className={`${styles.editorialResultsCell} ${styles.editorialResultsAuthor}`}>
                {article.authorName}
              </span>
              <span className={`${styles.editorialResultsCell} ${styles.editorialResultsType}`}>
                Editorial
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {showArchiveLabel ? (
        <p className={`${styles.editorialResultsLabel} ${styles.editorialResultsArchiveLabel}`}>
          Archive
        </p>
      ) : null}
    </section>
  );
}
