'use client';

import { LocaleLink } from './LumiScoreLocale';
import { localizedHref } from '@/lib/i18n/paths';
import { bookAuthorByline, bookCreditRole } from '@/lib/catalog/reviewed-coauthors';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { Book, VerifiedBookDescription } from '../data/books';
import { getVerifiedBackCover } from '@/lib/books/book-detail';
import { getGuestWantedStorageId } from '@/lib/collections/guest-want-to-read';
import {
  MAX_RATING,
  MIN_RATING,
  type BookRatingState,
} from '@/lib/ratings/model';
import { formatPublicRatingDisplay } from '@/lib/ratings/card-summaries';
import { BookCover, Header } from './LumiScoreHome';
import {EditionPresentationLabel} from './EditionPresentationLabel';
import { LumiScoreBookDescription, StreamedBookDescription } from './LumiScoreBookDescription';
import type { BookDescriptionResolution } from '@/lib/books/description-resolution';
import { useLumiScoreLocale } from './LumiScoreLocale';
import { LumiScoreReadingStatus } from './LumiScoreReadingStatus';
import type { ReadingStatus } from '@/lib/collections/model';
import type { BookCollectionContext } from '@/lib/supabase/collections';
import {
  canShowProgressDenominator,
  canShowSeriesDenominator,
} from '@/lib/collections/presentation';
import type { BookDetailPersonalization } from '@/lib/supabase/taste-test';
import { LumiScoreBreadcrumbs } from './LumiScoreBreadcrumbs';
import { catalogBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { BookEditorialGuide } from './EditorialLandingGuide';
import { StreamedBookAuthorLinks } from './BookAuthorLinks';
import type { AuthorBookLink } from '@/lib/books/author-discovery';
import type {
  MatchLabel,
  PersonalMatchResult,
} from '@/lib/recommendations/engine';
import { loadGuestBookMatch } from '@/lib/performance/guest-book-match';
import {
  TASTE_TEST_GUEST_STORAGE_KEY,
} from '@/lib/taste-test/guest-storage-key';
import { useWantToRead } from './useWantToRead';
import { measurementHeaders } from '@/lib/product-metrics/browser';
import type { HeaderAuthState } from '@/lib/auth/header';
import { normalizeEditionLanguage } from '@/lib/books/edition-ranking';
import { CoverScoreBadge } from './CoverScoreBadge';
import { bookAuthenticationReturnPath, type BookReturnNavigation } from '@/lib/navigation/book-return';
import { BookBackLink } from './BookBackLink';
import { guestRoundSessionKey, readGuestRoundSession } from '@/lib/taste-test/guest-round-session';

type LumiScoreBookDetailProps = {
  book: Book;
  description: VerifiedBookDescription | null;
  descriptionPromise?: Promise<BookDescriptionResolution>;
  authorLinksPromise?: Promise<AuthorBookLink[]>;
  initialRatingState: BookRatingState;
  initialReadingStatus: ReadingStatus | null;
  collectionContext: BookCollectionContext | null;
  personalization: BookDetailPersonalization;
  authState: HeaderAuthState;
  returnNavigation: BookReturnNavigation;
};

const MATCH_LABEL_KEYS: Record<MatchLabel, 'match.strong' | 'match.good' | 'match.possible' | 'match.early'> = {
  'Strong match': 'match.strong',
  'Good match': 'match.good',
  'Possible match': 'match.possible',
  'Early match': 'match.early',
};

const ratingChoices = Array.from(
  { length: MAX_RATING - MIN_RATING + 1 },
  (_, index) => index + MIN_RATING,
);

function GuestWantToRead({ book }: { book: Book }) {
  const { t, locale } = useLumiScoreLocale();
  const { wanted, toggleWanted, error } = useWantToRead(false, [book]);
  const isWanted = wanted.has(getGuestWantedStorageId(book));

  return (
    <div className="detail-guest-save"><button
      className={`want-button detail-want-button${isWanted ? ' is-wanted' : ''}`}
      type="button"
      aria-pressed={isWanted}
      onClick={() => toggleWanted(book)}
    >
      <span aria-hidden="true">{isWanted ? '✓' : '+'}</span>
      {t('home.wantToRead')}
    </button><span className="save-feedback" role="status">{error || (isWanted ? (locale === 'nl' ? 'Bewaard op dit apparaat · ' : 'Saved on this device · ') : '')}{!error && isWanted && <LocaleLink href="/my-books">{t('header.myBooks')}</LocaleLink>}</span></div>
  );
}

export function LumiScoreBookDetail({
  book,
  description,
  descriptionPromise,
  authorLinksPromise,
  initialRatingState,
  initialReadingStatus,
  collectionContext,
  personalization,
  authState,
  returnNavigation,
}: LumiScoreBookDetailProps) {
  const { locale, pagePath, t } = useLumiScoreLocale();
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingState, setRatingState] = useState(initialRatingState);
  const [readingStatus, setReadingStatus] = useState<ReadingStatus | null>(
    initialReadingStatus,
  );
  const [pendingRating, setPendingRating] = useState<number | 'remove' | null>(null);
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [guestPersonalization, setGuestPersonalization] = useState<{
    key: string;
    hasEvidence: boolean;
    match: PersonalMatchResult | null;
    roundExplanation?: string;
    hasRound?: boolean;
  } | null>(null);
  const detailPath = bookAuthenticationReturnPath(book.workId!, returnNavigation);
  const loginHref = `/login?next=${encodeURIComponent(detailPath)}`;
  const publicRating = formatPublicRatingDisplay(ratingState.lumiscore, ratingState.ratingCount, locale, ratingState.ratingBand, ratingState.publicRatingUnavailable);
  const score = publicRating.score;
  const backCover = getVerifiedBackCover(book);
  const isAuthenticated = ratingState.authenticated;
  const guestPersonalizationKey = `${book.workId ?? book.id}:${locale}:${personalization.candidate ? 'candidate' : 'none'}`;
  const currentGuestPersonalization = guestPersonalization?.key === guestPersonalizationKey
    ? guestPersonalization
    : null;
  const hasTasteEvidence = isAuthenticated
    ? personalization.hasEvidence
    : currentGuestPersonalization?.hasEvidence ?? false;
  const personalMatch = isAuthenticated
    ? personalization.match
    : currentGuestPersonalization?.match ?? null;
  const matchValue = personalMatch?.matchScore !== null && personalMatch?.matchScore !== undefined
    ? `${personalMatch.matchScore}%`
    : personalMatch?.matchLabel
      ? t(MATCH_LABEL_KEYS[personalMatch.matchLabel])
      : currentGuestPersonalization?.roundExplanation ? (locale === 'nl' ? 'Leestip' : 'Reading tip') : '—';
  const matchCopy = personalization.unavailable
    ? locale==='nl'?'Je leesprofiel kon niet laden. Probeer later opnieuw.':'Your reading profile could not load. Please try again later.'
    : currentGuestPersonalization?.roundExplanation
      ? currentGuestPersonalization.roundExplanation
    : !hasTasteEvidence && currentGuestPersonalization?.hasRound
      ? (locale === 'nl' ? 'Je persoonlijke leestips staan bij je smaaktestresultaat.' : 'Your personal reading tips are in your taste-test results.')
    : !hasTasteEvidence
    ? t('detail.unlockMatch')
    : !personalization.candidate ||
        personalization.candidate.coverageLevel === 'none' ||
        personalization.candidate.coverageLevel === 'era_only'
      ? null
      : personalMatch?.explanation
        ? personalMatch.explanation
        : personalMatch?.matchLabel === 'Early match'
          ? t('detail.matchEarlyCopy')
          : t('detail.matchNoOverlap');

  useEffect(() => {
    const candidate = personalization.candidate;
    if (isAuthenticated || !candidate) return;
    let active = true;

    const timer = window.setTimeout(() => {
      if (!active) return;
      let raw: string | null = null;
      let round: ReturnType<typeof readGuestRoundSession> = null;
      try { raw = localStorage.getItem(TASTE_TEST_GUEST_STORAGE_KEY); } catch { /* Optional browser storage. */ }
      try { round = readGuestRoundSession(sessionStorage.getItem(guestRoundSessionKey(locale))); } catch { /* Optional browser storage. */ }
      const roundExplanation = round?.result?.recommendations.find(item => item.book.workId === (book.workId ?? book.id))?.explanation;
      void loadGuestBookMatch(raw, candidate, book.workId ?? book.id, locale).then(result => {
        if (active) setGuestPersonalization({key:guestPersonalizationKey,...result,roundExplanation,hasRound:Boolean(round?.result)});
      }).catch(() => { /* Keep the existing unlock state; never invent a match. */ });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    book.id,
    book.workId,
    guestPersonalizationKey,
    isAuthenticated,
    locale,
    personalization.candidate,
  ]);

  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme === 'ink' ? 'paper' : 'ink';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next === 'paper' ? 'light' : 'dark';
    localStorage.setItem('lumiscore-theme', next);
  };

  const updateRating = async (rating: number) => {
    setPendingRating(rating);
    setRatingError(null);

    try {
      const response = await fetch(`/api/ratings/${book.workId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...measurementHeaders(locale, 'book_detail') },
        body: JSON.stringify({ rating }),
      });
      const payload = (await response.json()) as {
        state?: BookRatingState;
        error?: string;
      };
      if (response.status === 401) {
        window.location.assign(localizedHref(loginHref, locale));
        return;
      }
      if (!response.ok || !payload.state) {
        throw new Error(payload.error ?? t('detail.ratingSaveError'));
      }
      setRatingState(payload.state);
      try { sessionStorage.setItem('lumiscore-rating-changed', '1'); } catch { /* Optional navigation freshness. */ }
      setReadingStatus('read');
    } catch (error) {
      setRatingError(
        error instanceof Error ? error.message : t('detail.ratingSaveError'),
      );
    } finally {
      setPendingRating(null);
    }
  };

  const removeRating = async () => {
    setPendingRating('remove');
    setRatingError(null);

    try {
      const response = await fetch(`/api/ratings/${book.workId}`, {
        method: 'DELETE',
      });
      const payload = (await response.json()) as {
        state?: BookRatingState;
        error?: string;
      };
      if (response.status === 401) {
        window.location.assign(localizedHref(loginHref, locale));
        return;
      }
      if (!response.ok || !payload.state) {
        throw new Error(payload.error ?? t('detail.ratingRemoveError'));
      }
      setRatingState(payload.state);
      try { sessionStorage.setItem('lumiscore-rating-changed', '1'); } catch { /* Optional navigation freshness. */ }
    } catch (error) {
      setRatingError(
        error instanceof Error ? error.message : t('detail.ratingRemoveError'),
      );
    } finally {
      setPendingRating(null);
    }
  };

  return (
    <main className="book-detail-shell" data-product-work={book.workId}>
      <Header query={searchQuery} onQueryChange={setSearchQuery} onThemeToggle={toggleTheme} authState={authState} returnTo={detailPath}
          languageHrefForLocale={option => localizedHref(
            option === locale || book.detailLocales?.includes(option) ? pagePath : '/browse', option,
          )} />

      <article className={`book-detail${backCover ? ' has-back-cover' : ''}`}>
        <div className="detail-context"><BookBackLink returnNavigation={returnNavigation} collection={collectionContext?.collection} />
          <LumiScoreBreadcrumbs entries={catalogBreadcrumbs('book', book.title, `/book/${book.workId}`, locale)} locale={locale}/></div>
        <div className="detail-cover-gallery" role="group" aria-label={t('detail.bookCovers')}>
          <figure className="detail-cover-figure">
            <div className="detail-cover-wrap">
              <BookCover book={book} presentation="detail" publicScoreDisplay={score} label={t('detail.frontCoverOf', { title: book.title })} />
            </div>
          </figure>
          {backCover && (
            <figure className="detail-cover-figure">
              <div className="detail-cover-wrap detail-back-cover-wrap">
                <div className="book-cover detail-back-cover">
                  <CoverScoreBadge score={score} presentation="detail" />
                  <Image
                    src={backCover.url}
                    alt={t('detail.backCoverOf', { title: book.title })}
                    fill
                    sizes="(max-width: 560px) 78vw, 250px"
                    unoptimized
                  />
                </div>
              </div>
              <figcaption>{t('detail.backCover')}</figcaption>
            </figure>
          )}
        </div>
        <div className="detail-heading">
          <h1>{book.title}</h1><EditionPresentationLabel book={book} showAlternatives/>
          <p className="detail-author">{t(bookCreditRole(book) === 'editor' ? 'detail.editedBy' : 'detail.by', { author: bookAuthorByline(book, locale) })}</p>
          <p className="detail-year">{book.firstPublishYear ? t('common.firstPublished', { year: book.firstPublishYear }) : t('common.publicationUnavailable')}</p>
          <div className="detail-primary-actions">
            {book.workId && (ratingState.authenticated ? <LumiScoreReadingStatus workId={book.workId} status={readingStatus} authenticated returnTo={detailPath} onStatusChange={setReadingStatus} primarySave /> : <GuestWantToRead book={book} />)}
            <a className="detail-rate-link" href="#rate-book-heading">{t('detail.rateBook')} ↓</a>
          </div>
        </div>
        <div className="detail-copy">
          {collectionContext && (
            <section className="detail-collection" aria-label={t('collection.collection')}>
              <LocaleLink href={`/collection/${collectionContext.collection.slug}`}>
                <strong>
                  {t(
                    collectionContext.collection.collectionType === 'series'
                      ? 'collection.partOfSeries'
                      : collectionContext.collection.collectionType === 'author_collection'
                        ? 'collection.partOfAuthor'
                        : 'collection.partOfUniverse',
                    { name: collectionContext.collection.name },
                  )}
                  {collectionContext.collection.collectionType === 'series' && collectionContext.position !== null
                    ? ` · ${canShowSeriesDenominator(collectionContext.position, collectionContext.total)
                      ? t('collection.bookOf', { position: collectionContext.position, total: collectionContext.total })
                      : t('collection.bookPosition', { position: collectionContext.position })}`
                    : ''}
                </strong>
                <span>
                  {collectionContext.progress
                    ? `${canShowProgressDenominator(collectionContext.progress.total)
                      ? t('collection.readProgress', { read: collectionContext.progress.read, total: collectionContext.progress.total })
                      : t('collection.readCount', { read: collectionContext.progress.read })} · `
                    : ''}
                  {t(collectionContext.collection.collectionType === 'series'
                    ? 'collection.viewFullSeries'
                    : 'collection.viewAllBooks')} →
                </span>
              </LocaleLink>
            </section>
          )}

          <div className="detail-score-grid">
            <section className="detail-score-panel" aria-labelledby="lumiscore-heading">
              <span id="lumiscore-heading">LumiScore</span>
              <strong>{score}</strong>
              <p>{publicRating.count}</p>
            </section>
            <section className="detail-score-panel detail-match-panel" aria-labelledby="match-heading">
              <span id="match-heading">{t('detail.yourMatch')}</span>
              <strong>{matchValue}</strong>
              {matchCopy && <p role={personalization.unavailable?'status':undefined}>{matchCopy}</p>}
              {!isAuthenticated && currentGuestPersonalization?.hasRound && <LocaleLink href="/taste-test/preferences">{locale === 'nl' ? 'Terug naar mijn leestips' : 'Back to my reading tips'}</LocaleLink>}
            </section>
          </div>

          {book.workId && (descriptionPromise
            ? <StreamedBookDescription key={`${book.workId}:${book.editionId}:${locale}`} resolution={descriptionPromise} englishEditionFallback={book.englishEditionFallback} />
            : <LumiScoreBookDescription description={description} englishEditionFallback={book.englishEditionFallback} />)}
          <BookEditorialGuide book={book} locale={locale} hasSuzanneCollectionLink={collectionContext?.collection.slug === 'suzanne-vermeer'}/>
          {authorLinksPromise && <StreamedBookAuthorLinks key={`${book.workId}:${locale}`} author={book.author} links={authorLinksPromise}/>}

          <section className="rating-section" aria-labelledby="rate-book-heading">
            <div>
              <span className="eyebrow">{t('detail.yourRating')}</span>
              <h2 id="rate-book-heading">{t('detail.rateBook')}</h2>
              <p>{ratingState.authenticated
                ? ratingState.userRating
                  ? t('detail.currentRating', { rating: ratingState.userRating })
                  : t('detail.chooseRating')
                : t('detail.signInRatingCopy')}</p>
            </div>
            {ratingState.authenticated ? (
              <>
                <div className="rating-options" aria-label={t('detail.chooseRatingLabel')}>
                  {ratingChoices.map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      aria-label={t('detail.rateOutOf', { rating })}
                      aria-pressed={ratingState.userRating === rating}
                      disabled={pendingRating !== null}
                      onClick={() => void updateRating(rating)}
                    >
                      {pendingRating === rating ? '…' : rating}
                    </button>
                  ))}
                </div>
                {ratingState.userRating && (
                  <button
                    className="rating-remove"
                    type="button"
                    disabled={pendingRating !== null}
                    onClick={() => void removeRating()}
                  >
                    {pendingRating === 'remove' ? t('detail.removing') : t('detail.removeRating')}
                  </button>
                )}
              </>
            ) : (
              <LocaleLink className="primary-cta rating-sign-in" href={loginHref}>{t('detail.signInToRate')} <span>→</span></LocaleLink>
            )}
            <p className="rating-feedback" role="status" aria-live="polite">{ratingError ?? ''}</p>
          </section>

          <section className="detail-information" aria-labelledby="book-information-heading">
            <h2 id="book-information-heading">{t('detail.information')}</h2>
            <dl>
              <div><dt>{t(bookCreditRole(book) === 'editor' ? 'detail.editors' : 'detail.author')}</dt><dd>{book.authorId && /^[1-9]\d*$/.test(book.authorId) && Number.isSafeInteger(Number(book.authorId))
                ? <LocaleLink className="detail-author-link" href={'/browse?author=' + book.authorId}>{book.author}</LocaleLink>
                : book.author}{bookAuthorByline(book, locale).slice(book.author.length)}</dd></div>
              <div><dt>{t('detail.firstPublishedLabel')}</dt><dd>{book.firstPublishYear ?? t('common.unknown')}</dd></div>
              {book.editionTitle && book.editionTitle !== book.title && <div><dt>{t('detail.edition')}</dt><dd>{book.editionTitle}</dd></div>}
              {book.editionPublisher && <div><dt>{t('detail.publisher')}</dt><dd>{book.editionPublisher}</dd></div>}
              {book.editionLanguage && <div><dt>{t('detail.language')}</dt><dd>{normalizeEditionLanguage(book.editionLanguage) === 'nld' ? (locale === 'nl' ? 'Nederlands' : 'Dutch') : normalizeEditionLanguage(book.editionLanguage) === 'eng' ? (locale === 'nl' ? 'Engels' : 'English') : book.editionLanguage}</dd></div>}
              {book.isbn13 && <div><dt>ISBN-13</dt><dd>{book.isbn13}</dd></div>}
              {!book.isbn13 && book.isbn10 && <div><dt>ISBN-10</dt><dd>{book.isbn10}</dd></div>}
            </dl>
          </section>
        </div>
      </article>
    </main>
  );
}
