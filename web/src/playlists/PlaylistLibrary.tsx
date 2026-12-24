import { useBackAction } from '../app/use-back-action.ts';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { BoardLightController } from '../board-control/light-controller.ts';
import type { LocalDraftRepository } from '../drafts/repository.ts';
import type { LocalClimbDraft, LocalDraftId } from '../drafts/types.ts';
import type { BoardDefinition } from '../domain/boards/definition.ts';
import type { ConfiguredBoardInstallation } from '../installations/contracts.ts';
import { playlistReferenceKey } from './codec.ts';
import { PlaylistImportDialog } from './PlaylistImportDialog.tsx';
import { PlaylistPlayThrough } from './PlaylistPlayThrough.tsx';
import { PlaylistShareDialog } from './PlaylistShareDialog.tsx';
import type { PlaylistHistoryAdapter } from './portable-history.ts';
import type { PlaylistTransportAdapters } from './portable-transports.ts';
import type { LibraryBackupDelivery } from '../library-backup/delivery.ts';
import type { LocalPlaylistRepository } from './repository.ts';
import { resolvePlaylistEntries, type ResolvedPlaylistEntry } from './resolve.ts';
import type { LocalPlaylist, PlaylistId } from './types.ts';
import type { ClimbViewRecord } from '../climb-browser/types.ts';
import { UpstreamRemovedBadge } from '../climb-browser/UpstreamRemovedBadge.tsx';
import './playlists.css';

interface RetryState {
  readonly message: string;
  readonly label: string;
  readonly run: () => Promise<void>;
}

export interface PlaylistEditReturn {
  readonly playlistId: PlaylistId;
  readonly entryKey?: string;
  readonly rowKey?: string;
  readonly seconds?: string;
}

export interface PlaylistLibraryProps {
  readonly playlists: readonly LocalPlaylist[];
  readonly localClimbs: readonly LocalClimbDraft[];
  readonly providerClimbs?: readonly ClimbViewRecord[];
  readonly providerRead?: ProviderPlaylistRead;
  readonly onRetryProviderRead?: () => void;
  readonly repository: LocalPlaylistRepository;
  readonly draftRepository: LocalDraftRepository;
  readonly installation: ConfiguredBoardInstallation;
  readonly definition: BoardDefinition;
  readonly controller?: BoardLightController | null;
  readonly compatibilityIssue: (draft: LocalClimbDraft) => string | null;
  readonly onChanged: (playlist: LocalPlaylist | null) => void;
  readonly onRefresh: () => Promise<void>;
  readonly onEditLocalClimb?: (id: LocalDraftId, returnTo: PlaylistEditReturn) => void;
  readonly initialView?: PlaylistEditReturn | null;
  readonly initialImportFragment?: string | null;
  readonly history?: PlaylistHistoryAdapter;
  readonly transports?: PlaylistTransportAdapters;
  readonly shareBaseUrl?: URL | null;
  readonly deliverFile?: LibraryBackupDelivery;
  readonly onSafetyStateChange?: (state: PlaylistSafetyState) => void;
  readonly onOperationStart?: () => void;
  readonly onOperationEnd?: () => void;
}

export type ProviderPlaylistRead =
  | Readonly<{ status: 'loading' | 'ready' }>
  | Readonly<{ status: 'unavailable' | 'error'; message: string }>;

export interface PlaylistSafetyState {
  readonly dirty: boolean;
  readonly playing: boolean;
  readonly modalOpen: boolean;
  readonly pendingOperations: number;
}

function entryLabel(entry: ResolvedPlaylistEntry): string {
  const name = entry.climb?.name.trim();
  if (name) return name;
  if (entry.reference.kind === 'local') return `Missing local climb ${entry.reference.id}`;
  return `${entry.reference.id.provider} climb ${entry.reference.id.sourceId}`;
}

export function PlaylistLibrary({
  playlists,
  localClimbs,
  providerClimbs = [],
  providerRead = { status: 'ready' },
  onRetryProviderRead,
  repository,
  draftRepository,
  installation,
  definition,
  controller,
  compatibilityIssue,
  onChanged,
  onRefresh,
  onEditLocalClimb,
  initialView,
  initialImportFragment = null,
  history,
  transports,
  shareBaseUrl,
  deliverFile,
  onSafetyStateChange,
  onOperationStart,
  onOperationEnd,
}: PlaylistLibraryProps) {
  const playlistsRef = useRef(playlists);
  const [selectedId, setSelectedId] = useState<PlaylistId | null>(initialView?.playlistId ?? playlists[0]?.id ?? null);
  const [newName, setNewName] = useState('');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [playingId, setPlayingId] = useState<PlaylistId | null>(initialView?.entryKey ? initialView.playlistId : null);
  const [resumeEntryKey, setResumeEntryKey] = useState(initialView?.entryKey);
  const [returnRow, setReturnRow] = useState(initialView?.rowKey);
  const rowButton = useRef<HTMLButtonElement>(null);
  const [options, setOptions] = useState<string | null>(null);
  const [editingList, setEditingList] = useState(false);
  const optionsTrigger = useRef<HTMLButtonElement | null>(null);
  function closeOptions() {
    setOptions(null);
    optionsTrigger.current?.focus();
  }
  useBackAction(closeOptions, options !== null);
  useEffect(() => {
    if (!options) return;
    function dismiss(event: PointerEvent) {
      if (!(event.target instanceof Element && event.target.closest('[data-options]'))) setOptions(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') closeOptions();
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [options]);
  function more(key: string, label: string) {
    return (
      <button type="button" className="playlist-more" data-options="" aria-label={label}
        aria-expanded={options === key} onClick={(event) => {
          optionsTrigger.current = event.currentTarget;
          setOptions(options === key ? null : key);
        }}>⋮</button>
    );
  }
  useLayoutEffect(() => {
    setOptions(null);
    setEditingList(false);
  }, [selectedId]);
  const [sharing, setSharing] = useState(false);
  const [importing, setImporting] = useState(() => Boolean(initialImportFragment));
  const [pendingImportFragment, setPendingImportFragment] = useState(initialImportFragment);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<RetryState | null>(null);
  const importButtonRef = useRef<HTMLButtonElement>(null);
  playlistsRef.current = playlists;

  const currentListButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const strip = currentListButton.current?.closest('ul');
    const button = currentListButton.current;
    if (!strip || !button || strip.scrollWidth <= strip.clientWidth) return;
    const bounds = strip.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    if (item.left < bounds.left) strip.scrollLeft += item.left - bounds.left;
    else if (item.right > bounds.right) strip.scrollLeft += item.right - bounds.right;
  }, [selectedId, playingId]);

  const selected = playlists.find(({ id }) => id === selectedId) ?? null;
  useEffect(() => {
    if (!selectedId || !playlists.some(({ id }) => id === selectedId)) {
      setSelectedId(playlists[0]?.id ?? null);
    }
  }, [playlists, selectedId]);
  useLayoutEffect(() => {
    setName(selected?.name ?? '');
    setNotes(selected?.notes ?? '');
  }, [selected?.id, selected?.name, selected?.notes]);
  useEffect(() => {
    if (playingId && (!selected || selected.id !== playingId || selected.entries.length === 0)) {
      setPlayingId(null);
    }
  }, [playingId, selected]);

  async function refreshTruth() {
    try {
      await onRefresh();
    } catch {
      // The owning workspace exposes loading failures in its global error banner.
    }
  }

  async function mutate(label: string, action: () => Promise<void>) {
    onOperationStart?.();
    setStatus(`${label}…`);
    setError(null);
    try {
      await action();
      await refreshTruth();
      setStatus('Saved');
    } catch (cause) {
      await refreshTruth();
      setStatus('');
      setError({
        message: cause instanceof Error ? cause.message : `Could not ${label.toLowerCase()}.`,
        label: `Retry ${label.toLowerCase()}`,
        run: () => mutate(label, action),
      });
    } finally {
      onOperationEnd?.();
    }
  }

  function currentPlaylist(id: PlaylistId): LocalPlaylist {
    const playlist = playlistsRef.current.find((candidate) => candidate.id === id);
    if (!playlist) throw new Error('This list is no longer available.');
    return playlist;
  }

  async function createList() {
    const trimmed = newName.trim();
    if (!trimmed) {
      setError({ message: 'Enter a list name.', label: 'Retry create list', run: createList });
      return;
    }
    await mutate('Create list', async () => {
      const created = await repository.create({ name: trimmed, notes: '', entries: [] });
      onChanged(created);
      setSelectedId(created.id);
      setNewName('');
    });
  }

  function saveMetadata(id: PlaylistId, nextName: string, nextNotes: string) {
    const trimmed = nextName.trim();
    if (!trimmed) {
      setError({
        message: 'List name cannot be empty.',
        label: 'Retry save list',
        run: () => saveMetadata(id, nextName, nextNotes),
      });
      return Promise.resolve();
    }
    return mutate('Save list', async () => {
      const playlist = currentPlaylist(id);
      onChanged(
        await repository.update(playlist.id, playlist.revision, {
          name: trimmed,
          notes: nextNotes,
          entries: playlist.entries,
        }),
      );
    });
  }

  function moveEntry(id: PlaylistId, entryKey: string, delta: -1 | 1) {
    return mutate(delta < 0 ? 'Move entry up' : 'Move entry down', async () => {
      const playlist = currentPlaylist(id);
      const index = playlist.entries.findIndex((entry) => playlistReferenceKey(entry) === entryKey);
      const target = index + delta;
      if (index < 0 || target < 0 || target >= playlist.entries.length) return;
      const entries = [...playlist.entries];
      [entries[index], entries[target]] = [entries[target]!, entries[index]!];
      onChanged(
        await repository.update(playlist.id, playlist.revision, {
          name: playlist.name,
          notes: playlist.notes,
          entries,
        }),
      );
    });
  }

  function removeEntry(id: PlaylistId, entryKey: string) {
    return mutate('Remove entry', async () => {
      const playlist = currentPlaylist(id);
      onChanged(
        await repository.update(playlist.id, playlist.revision, {
          name: playlist.name,
          notes: playlist.notes,
          entries: playlist.entries.filter((entry) => playlistReferenceKey(entry) !== entryKey),
        }),
      );
    });
  }

  function deleteList(id: PlaylistId, listName: string) {
    if (!window.confirm(`Delete “${listName}” permanently? Member climbs will not be deleted.`)) {
      return;
    }
    void mutate('Delete list', async () => {
      const playlist = currentPlaylist(id);
      await repository.delete(playlist.id, playlist.revision);
      onChanged(null);
    });
  }

  const metadataDirty = Boolean(selected && (name !== selected.name || notes !== selected.notes));
  const unsaved = Boolean(newName.trim() || metadataDirty);
  useBackAction(() => {
    if (metadataDirty) return false;
    setEditingList(false);
  }, editingList && !playingId, 30);
  const resolved = selected ? resolvePlaylistEntries(selected, localClimbs, providerClimbs) : [];
  const localById = new Map(localClimbs.map((climb) => [climb.id, climb]));
  const resolvedCompatibilityIssue = (entry: ResolvedPlaylistEntry) => {
    if (entry.availability !== 'available' || entry.reference.kind !== 'local') return null;
    const local = localById.get(entry.reference.id);
    return local ? compatibilityIssue(local) : null;
  };
  const playing = Boolean(selected && selected.id === playingId && resolved.length > 0);

  useLayoutEffect(() => {
    if (!playing && returnRow) {
      rowButton.current?.focus({ preventScroll: true });
      rowButton.current?.scrollIntoView?.({ block: 'nearest' });
      setReturnRow(undefined);
    }
  }, [playing, returnRow]);

  useEffect(() => {
    onSafetyStateChange?.({
      dirty: unsaved,
      playing,
      modalOpen: sharing || importing,
      pendingOperations: 0,
    });
  }, [importing, unsaved, onSafetyStateChange, playing, sharing]);

  useEffect(
    () => () => {
      onSafetyStateChange?.({
        dirty: false,
        playing: false,
        modalOpen: false,
        pendingOperations: 0,
      });
    },
    [onSafetyStateChange],
  );

  function closePortableDialog(kind: 'share' | 'import') {
    if (kind === 'share') setSharing(false);
    else {
      setPendingImportFragment(null);
      setImporting(false);
    }
    queueMicrotask(() => {
      (kind === 'share' ? optionsTrigger : importButtonRef).current?.focus();
    });
  }

  return (
    <section
      className={`playlist-library${playing ? ' playlist-library--playing' : ''}`}
      aria-labelledby="playlist-library-heading"
    >
      <aside className="playlist-selector">
        <header>
          <h1 id="playlist-library-heading">Lists</h1>
          <button
            ref={importButtonRef}
            disabled={metadataDirty}
            className="button button--secondary"
            type="button"
            onClick={() => setImporting(true)}
          >
            Import list
          </button>
        </header>
        <form
          className="playlist-create"
          onSubmit={(event) => {
            event.preventDefault();
            void createList();
          }}
        >
          <label htmlFor="playlist-new-name">New list</label>
          <div>
            <input
              id="playlist-new-name"
              value={newName}
              onChange={(event) => setNewName(event.currentTarget.value)}
              placeholder="Weekend projects"
            />
            <button className="button button--primary" type="submit" disabled={metadataDirty}>
              Create list
            </button>
          </div>
        </form>
        {playlists.length === 0 ? (
          <section className="playlist-empty">
            <p aria-hidden="true">≡</p>
            <h2>No lists yet</h2>
            <p>Create a list, then add Draft, Finished or catalog climbs from climb details.</p>
          </section>
        ) : (
          <ul className="playlist-selector-list">
            {playlists.map((playlist) => (
              <li key={playlist.id}>
                <button
                  type="button"
                  ref={selected?.id === playlist.id ? currentListButton : null}
                  disabled={metadataDirty && playlist.id !== selected?.id}
                  aria-current={selected?.id === playlist.id ? 'true' : undefined}
                  onClick={() => {
                    setPlayingId(null);
                    setStatus('');
                    setSelectedId(playlist.id);
                  }}
                >
                  <strong>{playlist.name}</strong>
                  <span>
                    {playlist.entries.length} {playlist.entries.length === 1 ? 'climb' : 'climbs'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
      <div className="playlist-editor">
        {error && (
          <div className="playlist-error" role="alert">
            <p>{error.message}</p>
            <button type="button" onClick={() => void error.run()}>
              {error.label}
            </button>
          </div>
        )}
        {selected && playing ? (
          <PlaylistPlayThrough
            playlist={selected}
            entries={resolved}
            definition={definition}
            controller={controller}
            compatibilityIssue={resolvedCompatibilityIssue}
            onExit={(key) => { setReturnRow(key); setPlayingId(null); setResumeEntryKey(undefined); }}
            initialSeconds={resumeEntryKey && selected.id === initialView?.playlistId ? initialView.seconds : undefined}
            initialEntryKey={resumeEntryKey}
            onEditLocalClimb={onEditLocalClimb
              ? (id, entryKey, seconds) => onEditLocalClimb(id, { playlistId: selected.id, entryKey, seconds })
              : undefined}
          />
        ) : selected ? (
          <>
            <header className="playlist-toolbar">
              <strong>{selected.name}</strong>
              <span role="status" aria-label="List changes" aria-live="polite">{status}</span>
              <button className="button button--primary" type="button"
                disabled={!resolved.length || unsaved}
                onClick={() => { setOptions(null); setResumeEntryKey(undefined); setPlayingId(selected.id); }}>
                Play list
              </button>
              {more('list', 'List options')}
            </header>
            {options === 'list' && (
              <div className="playlist-entry-actions" data-options="">
                <button type="button" onClick={() => { closeOptions(); setEditingList(true); }}>Edit list</button>
                <button type="button" disabled={unsaved} onClick={() => { closeOptions(); setSharing(true); }}>Share list</button>
                <button className="button--destructive" type="button" disabled={unsaved}
                  onClick={() => { closeOptions(); deleteList(selected.id, selected.name); }}>Delete list</button>
              </div>
            )}
            {editingList && (
              <form className="playlist-metadata" onSubmit={(event) => {
                event.preventDefault();
                void saveMetadata(selected.id, name, notes);
              }}>
                <label htmlFor="playlist-name">List name</label>
                <input id="playlist-name" value={name} onChange={(event) => setName(event.currentTarget.value)} />
                <label htmlFor="playlist-notes">Notes</label>
                <textarea id="playlist-notes" rows={3} value={notes} onChange={(event) => setNotes(event.currentTarget.value)} />
                <div className="playlist-metadata-actions">
                  <button className="button button--secondary" type="submit">Save changes</button>
                  <button className="button button--secondary" type="button" onClick={() => {
                    setName(selected.name);
                    setNotes(selected.notes);
                    setEditingList(false);
                  }}>{metadataDirty ? 'Cancel' : 'Done'}</button>
                </div>
              </form>
            )}
            <section className="playlist-entries" aria-labelledby="playlist-entries-heading">
              <header>
                <h2 id="playlist-entries-heading">Climbs</h2>
                <span>{resolved.length}</span>
              </header>
              {selected.entries.some(({ kind }) => kind === 'provider') && providerRead.status === 'loading' && (
                <p role="status" className="playlist-muted">Loading catalog climbs…</p>
              )}
              {selected.entries.some(({ kind }) => kind === 'provider') && (providerRead.status === 'unavailable' || providerRead.status === 'error') && (
                <p role="alert" className="playlist-error">
                  {providerRead.message}{' '}
                  {onRetryProviderRead && <button type="button" onClick={onRetryProviderRead}>Retry catalog climbs</button>}
                </p>
              )}
              {resolved.length === 0 ? (
                <p className="playlist-muted">
                  This list is empty. Open a Draft, Finished or catalog climb and choose Add to lists.
                </p>
              ) : (
                <ol>
                  {resolved.map((entry, index) => {
                    const label = entryLabel(entry);
                    const local =
                      entry.reference.kind === 'local'
                        ? localById.get(entry.reference.id)
                        : undefined;
                    const localId = entry.reference.kind === 'local' ? entry.reference.id : null;
                    const issue = local ? compatibilityIssue(local) : null;
                    const unavailable = entry.availability !== 'available' || issue !== null;
                    const availability =
                      entry.availability === 'trashed'
                        ? 'In Trash'
                        : entry.availability === 'missing'
                          ? entry.reference.kind === 'provider'
                            ? providerRead.status === 'ready'
                              ? `Unavailable at ${installation.config.angle}°`
                              : providerRead.status === 'loading' ? 'Loading catalog' : 'Catalog lookup unavailable'
                            : 'Missing'
                          : issue
                            ? 'Unavailable here'
                            : 'Available';
                    return (
                      <li key={entry.key}>
                        <div className="playlist-entry-copy">
                          <strong>{label}</strong>
                          {entry.climb?.upstreamRemovedOn && <UpstreamRemovedBadge />}
                          <span
                            className={`playlist-availability playlist-availability--${unavailable ? 'unavailable' : 'available'}`}
                          >
                            {availability}
                          </span>
                          {entry.reference.kind === 'provider' && entry.climb?.setter && (
                            <span className="playlist-entry-detail">set by {entry.climb.setter}</span>
                          )}
                          {issue && <span className="playlist-entry-detail">{issue}.</span>}
                          {!entry.climb && (
                            <span className="playlist-entry-detail">Reference: {entry.key}</span>
                          )}
                        </div>
                        <div className="playlist-entry-actions">
                          <button ref={returnRow === entry.key ? rowButton : null} type="button" aria-label={`View ${label}`} disabled={unavailable || unsaved}
                            onClick={() => { setOptions(null); setResumeEntryKey(entry.key); setPlayingId(selected.id); }}>
                            View
                          </button>
                          {more(entry.key, `Options for ${label}`)}
                        </div>
                        {options === entry.key && (
                          <div className="playlist-entry-actions playlist-row-options" data-options=""
                            onClick={closeOptions}>
                            {localId && onEditLocalClimb && (
                              <button type="button" disabled={unavailable || unsaved} aria-label={`Edit ${label}`}
                                onClick={() => onEditLocalClimb(localId, { playlistId: selected.id, rowKey: entry.key })}>Edit</button>
                            )}
                            <button type="button" disabled={index === 0} aria-label={`Move up ${label}`}
                              onClick={() => void moveEntry(selected.id, entry.key, -1)}>Move up</button>
                            <button type="button" disabled={index === resolved.length - 1} aria-label={`Move down ${label}`}
                              onClick={() => void moveEntry(selected.id, entry.key, 1)}>Move down</button>
                            <button type="button" aria-label={`Remove ${label} from list`}
                              onClick={() => void removeEntry(selected.id, entry.key)}>Remove</button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </>
        ) : (
          <section className="playlist-no-selection">
            <p>Create a list to collect climbs for a project, circuit, or session.</p>
          </section>
        )}
      </div>
      {selected && sharing && (
        <PlaylistShareDialog
          playlist={selected}
          localClimbs={localClimbs}
          baseUrl={shareBaseUrl}
          deliverFile={deliverFile}
          onOperationStart={onOperationStart}
          onOperationEnd={onOperationEnd}
          transports={transports}
          onClose={() => closePortableDialog('share')}
        />
      )}
      {importing && (
        <PlaylistImportDialog
          installation={installation}
          drafts={draftRepository}
          playlists={repository}
          initialFragment={pendingImportFragment}
          history={history}
          onImported={async (result) => {
            onChanged(result.playlist);
            setSelectedId(result.playlist.id);
            await onRefresh();
          }}
          onRefresh={onRefresh}
          onOperationStart={onOperationStart}
          onOperationEnd={onOperationEnd}
          onClose={() => closePortableDialog('import')}
        />
      )}
    </section>
  );
}
