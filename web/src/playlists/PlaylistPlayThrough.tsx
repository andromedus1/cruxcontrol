import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { BoardLightController } from '../board-control/light-controller.ts';
import { ClimbDetail } from '../climb-browser/ClimbDetail.tsx';
import type { ClimbNavigation } from '../climb-browser/navigation.ts';
import { useClimbNavigationInput } from '../climb-browser/use-climb-navigation-input.ts';
import type { LocalDraftId } from '../drafts/types.ts';
import type { BoardDefinition } from '../domain/boards/definition.ts';
import type { ResolvedPlaylistEntry } from './resolve.ts';
import type { LocalPlaylist, PlaylistId } from './types.ts';
import '../climb-browser/LocalClimbViewer.css';
import './playlists.css';
import { useBackAction } from '../app/use-back-action.ts';

export interface PlaylistPlayThroughProps {
  readonly playlist: LocalPlaylist;
  readonly entries: readonly ResolvedPlaylistEntry[];
  readonly definition: BoardDefinition;
  readonly controller?: BoardLightController | null;
  readonly compatibilityIssue: (entry: ResolvedPlaylistEntry) => string | null;
  readonly onExit: (entryKey?: string) => void;
  readonly initialSeconds?: string;
  readonly initialEntryKey?: string;
  readonly onEditLocalClimb?: (id: LocalDraftId, entryKey: string, seconds: string) => void;
}

interface PlayThroughPosition {
  readonly playlistId: PlaylistId;
  readonly key: string | null;
  readonly index: number;
}

function entryLabel(entry: ResolvedPlaylistEntry): string {
  const name = entry.climb?.name.trim();
  if (name) return name;
  if (entry.reference.kind === 'local') return `Missing local climb ${entry.reference.id}`;
  return `${entry.reference.id.provider} climb ${entry.reference.id.sourceId}`;
}

function unavailableReason(entry: ResolvedPlaylistEntry, issue: string | null): string {
  if (entry.availability === 'trashed') {
    return 'This climb is in Trash. Restore it before viewing or lighting it.';
  }
  if (entry.availability === 'missing') {
    return entry.reference.kind === 'local'
      ? 'This local climb is missing. Its list position is preserved until you remove it.'
      : 'This provider climb is not installed or could not be resolved on this device.';
  }
  return issue ? `This climb ${issue}.` : 'This climb is unavailable on the active board.';
}

export function PlaylistPlayThrough({
  playlist,
  entries,
  definition,
  controller,
  compatibilityIssue,
  onExit,
  initialEntryKey,
  initialSeconds,
  onEditLocalClimb,
}: PlaylistPlayThroughProps) {
  const headerRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if ((headerRef.current?.getBoundingClientRect().top ?? 0) < 0) {
      headerRef.current?.scrollIntoView?.({ block: 'start' });
    }
  }, []);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const pendingFocus = useRef<'previous' | 'next' | null>(null);
  const [position, setPosition] = useState<PlayThroughPosition>(() => ({
    playlistId: playlist.id,
    key: initialEntryKey ?? entries[0]?.key ?? null,
    index: 0,
  }));

  const playlistChanged = position.playlistId !== playlist.id;
  const keyedIndex = playlistChanged ? -1 : entries.findIndex(({ key }) => key === position.key);
  const currentIndex =
    entries.length === 0
      ? -1
      : playlistChanged
        ? 0
        : keyedIndex >= 0
          ? keyedIndex
          : Math.min(position.index, entries.length - 1);
  const current = currentIndex >= 0 ? (entries[currentIndex] ?? null) : null;

  const exit = () => onExit(current?.key);
  useBackAction(exit, true, 20);

  useEffect(() => {
    const key = current?.key ?? null;
    if (
      position.playlistId !== playlist.id ||
      position.key !== key ||
      position.index !== Math.max(currentIndex, 0)
    ) {
      setPosition({ playlistId: playlist.id, key, index: Math.max(currentIndex, 0) });
    }
  }, [current?.key, currentIndex, playlist.id, position]);

  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    const target = pendingFocus.current === 'previous' ? previousRef.current : nextRef.current;
    pendingFocus.current = null;
    if (target && !target.disabled) target.focus();
    else statusRef.current?.focus();
  }, [currentIndex, entries.length]);

  const move = (index: number, source: HTMLButtonElement | null) => {
    const entry = entries[index];
    if (!entry) return;
    if (source && document.activeElement === source) {
      if (index === 0) pendingFocus.current = 'next';
      else if (index === entries.length - 1) pendingFocus.current = 'previous';
    }
    setPosition({ playlistId: playlist.id, key: entry.key, index });
  };

  // Swipes and arrow keys go through the same move and bounds as the buttons, on
  // available climbs and unavailable placeholders alike.
  const navigation: ClimbNavigation | null = current
    ? {
        positionLabel: `${currentIndex + 1} of ${entries.length}`,
        canPrevious: currentIndex > 0,
        canNext: currentIndex < entries.length - 1,
        onPrevious: () => move(currentIndex - 1, previousRef.current),
        onNext: () => move(currentIndex + 1, nextRef.current),
      }
    : null;
  const input = useClimbNavigationInput<HTMLDivElement>(navigation, current?.key ?? null);

  const issue = current?.availability === 'available' ? compatibilityIssue(current) : null;
  const available = Boolean(current?.climb && current.availability === 'available' && !issue);
  const navigationRef = useRef<HTMLElement>(null);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(initialSeconds ?? '10');
  const delay = Number(seconds);
  const validDelay = Number.isInteger(delay) && delay >= 3 && delay <= 3600;
  const nextIndex = entries.length > 1 ? (currentIndex + 1) % entries.length : -1;
  const nextKey = entries[nextIndex]?.key;

  useLayoutEffect(() => {
    if (running) navigationRef.current?.scrollIntoView?.({ block: 'start' });
  }, [running]);

  // Advance by identity through the normal detail/lighting path. A fresh timer
  // after manual navigation prevents an immediate second move after a swipe.
  useEffect(() => {
    if (!running) return;
    if (!available || playlistChanged || !nextKey || document.hidden) {
      setRunning(false);
      return;
    }
    const pauseWhenHidden = () => {
      if (document.hidden) setRunning(false);
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    const timer = validDelay ? window.setTimeout(() => {
      if (!document.hidden) setPosition({ playlistId: playlist.id, key: nextKey, index: nextIndex });
    }, delay * 1000) : undefined;
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', pauseWhenHidden);
    };
  }, [running, available, playlistChanged, playlist.id, current?.key, nextIndex, nextKey, validDelay, delay]);

  const headingId = `playlist-play-through-${playlist.id}`;

  return (
    <section className="playlist-play-through" aria-labelledby={headingId}>
      <header ref={headerRef} className="playlist-play-through__header">
        <div>
          <p className="eyebrow">Playing list</p>
          <h1 id={headingId}>{playlist.name}</h1>
        </div>
        <button className="button button--secondary" type="button" onClick={exit}>
          Exit play-through
        </button>
      </header>
      {current ? (
        <div
          ref={input.swipeRef}
          className={`playlist-play-through__body climb-swipe-zone${input.nudge ? ` climb-swipe-zone--nudge-${input.nudge}` : ''}`}
          tabIndex={-1}
          onKeyDown={input.onKeyDown}
        >
          <nav ref={navigationRef} className="playlist-play-through__navigation" aria-label="Playlist navigation">
            <p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" data-climb-nav="">
              <span>{currentIndex + 1} of {entries.length}</span> — {entryLabel(current)}
              {input.announcement && <span className="playlist-play-through__end"> · {input.announcement}</span>}
            </p>
            <button
              ref={previousRef}
              className="button button--secondary"
              type="button"
              data-climb-nav=""
              disabled={currentIndex === 0}
              onClick={(event) => move(currentIndex - 1, event.currentTarget)}
            >
              Previous
            </button>
            <button
              ref={nextRef}
              className="button button--secondary"
              type="button"
              data-climb-nav=""
              disabled={currentIndex === entries.length - 1}
              onClick={(event) => move(currentIndex + 1, event.currentTarget)}
            >
              Next
            </button>
            {entries.length > 1 && (
              <div className="playlist-slideshow" data-no-swipe="">
                <button type="button" className="button button--secondary"
                  disabled={!running && (!available || !validDelay)}
                  onClick={() => setRunning(!running)}>
                  {running ? 'Pause slideshow' : 'Start slideshow'}
                </button>
                <label>
                  <input type="number" inputMode="numeric" min="3" max="3600" step="1"
                    aria-label="Seconds per slide" aria-invalid={!validDelay}
                    value={seconds} onChange={(event) => setSeconds(event.target.value)} />
                  sec
                </label>
                {!validDelay && <span role="alert">Enter 3–3600 whole seconds.</span>}
              </div>
            )}
          </nav>
          {available && current.climb ? (
            <div className="playlist-play-through__climb" data-slideshow={running || undefined} key={current.key}>
              <ClimbDetail
                definition={definition}
                climb={current.climb}
                controller={controller}
                showBoardControls={false}
                headingLevel={2}
                onEdit={current.reference.kind === 'local' && onEditLocalClimb
                  ? () => {
                      if (current.reference.kind === 'local') onEditLocalClimb(current.reference.id, current.key, seconds);
                    }
                  : undefined}
              />
            </div>
          ) : (
            <article className="playlist-play-through__unavailable" key={current.key}>
              <p className="eyebrow">Unavailable climb</p>
              <h2>{entryLabel(current)}</h2>
              <p className="playlist-play-through__reference">Reference: {current.key}</p>
              <p>{unavailableReason(current, issue)}</p>
            </article>
          )}
        </div>
      ) : (
        <div className="playlist-play-through__unavailable">
          <h2>This list is empty</h2>
          <p>Exit play-through to add a climb.</p>
        </div>
      )}
    </section>
  );
}
