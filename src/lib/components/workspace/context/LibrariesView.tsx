import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Book, FileText, Globe, Play, Plus, Search, Trash2, Upload, X } from '../../PixelIcons';
import { BACKDROP_TRANSITION, MODAL_TRANSITION } from '../../../data/motionTokens';
import { TactileButton } from '../../ui/TactileButton';

export interface LibraryEntry {
  id: string;
  name: string;
  createdBy: string;
  access: 'Private' | 'Shared';
  lastUpdated: string;
  files: string[];
  kind: 'library' | 'website';
}

const INITIAL_LIBRARIES: LibraryEntry[] = [
  {
    id: 'lib-new-library',
    name: 'New Library',
    createdBy: 'You',
    access: 'Private',
    lastUpdated: '4 seconds ago',
    files: [],
    kind: 'library',
  },
];

type LibraryTab = 'my' | 'shared' | 'all';

interface LibrariesViewProps {
  onRunPrompt: (prompt: string) => void;
}

export function LibrariesView({ onRunPrompt }: LibrariesViewProps) {
  const [libraries, setLibraries] = useState<LibraryEntry[]>(INITIAL_LIBRARIES);
  // Default to "All" active tab
  const [activeTab, setActiveTab] = useState<LibraryTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [newLibOpen, setNewLibOpen] = useState(false);
  const [libNameDraft, setLibNameDraft] = useState('');
  const [libAccessDraft, setLibAccessDraft] = useState<'Private' | 'Shared'>('Private');
  const [libError, setLibError] = useState('');

  const [indexSiteOpen, setIndexSiteOpen] = useState(false);
  const [siteUrlDraft, setSiteUrlDraft] = useState('');
  const [siteError, setSiteError] = useState('');

  const [selectedLibraryId, setSelectedLibraryId] = useState<string | null>(null);
  const [newFileDraft, setNewFileDraft] = useState('');
  const [fileError, setFileError] = useState('');

  const selectedLibrary = libraries.find((l) => l.id === selectedLibraryId) ?? null;

  useEffect(() => {
    if (!newLibOpen && !indexSiteOpen && !selectedLibraryId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNewLibOpen(false);
        setIndexSiteOpen(false);
        setSelectedLibraryId(null);
        setFileError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [newLibOpen, indexSiteOpen, selectedLibraryId]);

  const filteredLibraries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return libraries.filter((lib) => {
      if (activeTab === 'my' && lib.createdBy !== 'You') return false;
      if (activeTab === 'shared' && lib.access !== 'Shared') return false;
      if (q) {
        return (
          lib.name.toLowerCase().includes(q) ||
          lib.createdBy.toLowerCase().includes(q) ||
          lib.access.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [libraries, activeTab, searchQuery]);

  const handleCreateLibrary = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = libNameDraft.trim();
    if (!cleaned) {
      setLibError('Please enter a library name.');
      return;
    }
    const created: LibraryEntry = {
      id: `lib-${Date.now()}`,
      name: cleaned,
      createdBy: 'You',
      access: libAccessDraft,
      lastUpdated: 'Just now',
      files: [],
      kind: 'library',
    };
    setLibraries((prev) => [created, ...prev]);
    setLibNameDraft('');
    setLibAccessDraft('Private');
    setLibError('');
    setNewLibOpen(false);
  };

  const handleIndexWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = siteUrlDraft.trim();
    if (!cleaned) {
      setSiteError('Please enter a website URL to index.');
      return;
    }
    let displayName = cleaned;
    try {
      const parsed = new URL(cleaned.startsWith('http') ? cleaned : `https://${cleaned}`);
      displayName = parsed.hostname.replace(/^www\./, '');
    } catch {
      setSiteError('Please enter a valid URL (e.g., https://docs.soodoh.ai).');
      return;
    }
    const created: LibraryEntry = {
      id: `site-${Date.now()}`,
      name: displayName,
      createdBy: 'You',
      access: 'Private',
      lastUpdated: 'Just now',
      files: [`${displayName}/index.html`, `${displayName}/docs`],
      kind: 'website',
    };
    setLibraries((prev) => [created, ...prev]);
    setSiteUrlDraft('');
    setSiteError('');
    setIndexSiteOpen(false);
  };

  const handleAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLibrary) return;
    const filename = newFileDraft.trim();
    if (!filename) {
      setFileError('Please enter a file name to add.');
      return;
    }
    setFileError('');
    setLibraries((prev) =>
      prev.map((lib) =>
        lib.id === selectedLibrary.id
          ? { ...lib, files: [...lib.files, filename], lastUpdated: 'Just now' }
          : lib
      )
    );
    setNewFileDraft('');
  };

  const handleRemoveFile = (libId: string, index: number) => {
    setLibraries((prev) =>
      prev.map((lib) =>
        lib.id === libId
          ? {
              ...lib,
              files: lib.files.filter((_, idx) => idx !== index),
              lastUpdated: 'Just now',
            }
          : lib
      )
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
            Libraries
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
            Organize and include information for your chats.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <TactileButton
            variant="soft"
            size="sm"
            onClick={() => {
              setSiteError('');
              setIndexSiteOpen(true);
            }}
          >
            Index website
          </TactileButton>
          <TactileButton
            variant="primary"
            size="sm"
            onClick={() => {
              setLibError('');
              setNewLibOpen(true);
            }}
          >
            <Plus className="size-4 stroke-[2]" />
            <span>New library</span>
          </TactileButton>
        </div>
      </div>

      {/* Tabs Row */}
      <div
        role="tablist"
        aria-label="Library filters"
        className="mt-5 flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {(
          [
            ['my', 'My libraries'],
            ['shared', 'Shared'],
            ['all', 'All'],
          ] as [LibraryTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`h-8 shrink-0 whitespace-nowrap rounded-md px-3 text-[13.5px] font-medium transition-colors cursor-pointer ${
              activeTab === id
                ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Full-width Search Bar */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search libraries"
          aria-label="Search libraries"
          className="h-[38px] w-full rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] pl-9 pr-8 text-[13.5px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-darker)] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Clear library search"
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Mobile Libraries Card List (< sm) */}
      <div className="mt-5 flex flex-col gap-2.5 sm:hidden">
        {filteredLibraries.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-default)]/70 bg-[var(--bg-default)] px-4 py-10 text-center text-sm text-[var(--text-muted)]">
            No libraries match your current view.
          </div>
        ) : (
          filteredLibraries.map((lib) => (
            <button
              key={lib.id}
              type="button"
              onClick={() => setSelectedLibraryId(lib.id)}
              className="flex w-full flex-col gap-2 rounded-xl border border-[var(--border-default)]/70 bg-[var(--bg-default)] p-3.5 text-left transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  {lib.kind === 'website' ? (
                    <Globe className="size-3.5 shrink-0 text-[var(--text-subtle)]" />
                  ) : (
                    <Book className="size-3.5 shrink-0 text-[var(--text-subtle)]" />
                  )}
                  <span className="truncate text-[14px] font-medium text-[var(--text-default)]">
                    {lib.name}
                  </span>
                </span>
                <span className="shrink-0 rounded bg-[var(--state-soft)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--text-subtle)]">
                  {lib.files.length} {lib.files.length === 1 ? 'file' : 'files'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                <span>{lib.createdBy}</span>
                <span aria-hidden="true">·</span>
                <span>{lib.access}</span>
                <span aria-hidden="true">·</span>
                <span>{lib.lastUpdated}</span>
              </div>
            </button>
          ))
        )}
      </div>

      {/* 5-Column Libraries Table (Tablet & Desktop >= sm) */}
      <div className="mt-6 hidden sm:block overflow-x-auto">
        <table className="w-full min-w-[580px] table-fixed border-collapse text-left">
          <thead>
            <tr className="text-[13px] font-medium text-[var(--text-default)]">
              <th className="w-[24%] py-3 pl-2 pr-3 font-medium">Library</th>
              <th className="w-[18%] py-3 px-3 font-medium">Created by</th>
              <th className="w-[18%] py-3 px-3 font-medium">Access</th>
              <th className="w-[25%] py-3 px-3 font-medium">Last updated</th>
              <th className="w-[15%] py-3 pl-3 pr-2 text-right font-medium">Files</th>
            </tr>
          </thead>
          <tbody>
            {filteredLibraries.length === 0 ? (
              <tr className="border-t border-[var(--border-default)]/60">
                <td colSpan={5} className="py-10 text-center text-sm text-[var(--text-muted)]">
                  No libraries match your current view.
                </td>
              </tr>
            ) : (
              filteredLibraries.map((lib) => (
                <tr
                  key={lib.id}
                  onClick={() => setSelectedLibraryId(lib.id)}
                  className="border-b border-[var(--border-default)]/60 transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <td className="py-3.5 pl-2 pr-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLibraryId(lib.id);
                      }}
                      className="flex w-full items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none"
                    >
                      {lib.kind === 'website' ? (
                        <Globe className="size-3.5 shrink-0 text-[var(--text-subtle)]" />
                      ) : (
                        <Book className="size-3.5 shrink-0 text-[var(--text-subtle)]" />
                      )}
                      <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">
                        {lib.name}
                      </span>
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-[13.5px] text-[var(--text-muted)]">
                    {lib.createdBy}
                  </td>
                  <td className="py-3.5 px-3 text-[13.5px] text-[var(--text-muted)]">
                    {lib.access}
                  </td>
                  <td className="py-3.5 px-3 text-[13.5px] text-[var(--text-muted)]">
                    {lib.lastUpdated}
                  </td>
                  <td className="py-3.5 pl-3 pr-2 text-right text-[13.5px] text-[var(--text-muted)]">
                    {lib.files.length}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* New Library Modal */}
      <AnimatePresence>
      {newLibOpen && (
        <motion.div
          key="new-lib-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setNewLibOpen(false)}
        >
          <motion.div
            key="new-lib-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label="New library"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-default)]">New library</h2>
              <button
                type="button"
                aria-label="Close new library dialog"
                onClick={() => setNewLibOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Group PDFs, specs, and notes to attach directly to Soodoh conversations.
            </p>

            <form onSubmit={handleCreateLibrary} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="library-name-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Library name
                </label>
                <input
                  id="library-name-input"
                  type="text"
                  value={libNameDraft}
                  onChange={(e) => {
                    setLibNameDraft(e.target.value);
                    setLibError('');
                  }}
                  placeholder="e.g., Q2 Product Specs"
                  autoFocus
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[var(--text-subtle)]">
                  Access
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Private', 'Shared'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setLibAccessDraft(mode)}
                      className={`h-9 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        libAccessDraft === mode
                          ? 'border-[#fa500f] bg-[#fa500f]/10 text-[var(--text-default)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-input)] text-[var(--text-subtle)] hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {libError && <p className="text-xs text-[#ef4444]">{libError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <TactileButton
                  variant="soft"
                  size="sm"
                  onClick={() => setNewLibOpen(false)}
                >
                  Cancel
                </TactileButton>
                <TactileButton type="submit" variant="primary" size="sm">
                  Create library
                </TactileButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Index Website Modal */}
      <AnimatePresence>
      {indexSiteOpen && (
        <motion.div
          key="index-site-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setIndexSiteOpen(false)}
        >
          <motion.div
            key="index-site-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label="Index website"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-default)]">Index website</h2>
              <button
                type="button"
                aria-label="Close index website dialog"
                onClick={() => setIndexSiteOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Crawl documentation or public pages into a searchable Soodoh library.
            </p>

            <form onSubmit={handleIndexWebsite} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="website-url-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Website URL
                </label>
                <input
                  id="website-url-input"
                  type="text"
                  value={siteUrlDraft}
                  onChange={(e) => {
                    setSiteUrlDraft(e.target.value);
                    setSiteError('');
                  }}
                  placeholder="https://docs.soodoh.ai"
                  autoFocus
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              {siteError && <p className="text-xs text-[#ef4444]">{siteError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <TactileButton
                  variant="soft"
                  size="sm"
                  onClick={() => setIndexSiteOpen(false)}
                >
                  Cancel
                </TactileButton>
                <TactileButton type="submit" variant="primary" size="sm">
                  Start indexing
                </TactileButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Selected Library Drawer / Modal */}
      <AnimatePresence>
      {selectedLibrary && (
        <motion.div
          key="selected-lib-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedLibraryId(null)}
        >
          <motion.div
            key="selected-lib-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label={selectedLibrary.name}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--state-soft)] text-[var(--text-default)]">
                  {selectedLibrary.kind === 'website' ? (
                    <Globe className="size-4" />
                  ) : (
                    <Book className="size-4" />
                  )}
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-default)]">
                    {selectedLibrary.name}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {selectedLibrary.access} · Updated {selectedLibrary.lastUpdated}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close library details"
                onClick={() => setSelectedLibraryId(null)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form
              noValidate
              onSubmit={handleAddFile}
              className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2"
            >
              <input
                type="text"
                value={newFileDraft}
                onChange={(e) => {
                  setNewFileDraft(e.target.value);
                  setFileError('');
                }}
                placeholder="Add file name (e.g., Q2-Roadmap.pdf)"
                aria-label="Add file to library"
                className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
              />
              <button
                type="submit"
                className="inline-flex h-9 w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg bg-[var(--state-soft)] px-3 text-xs font-medium text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
              >
                <Upload className="size-3.5" />
                <span>Add file</span>
              </button>
            </form>
            {fileError && (
              <p role="alert" className="mt-1.5 text-xs text-[#dc2626] dark:text-[#f87171]">
                {fileError}
              </p>
            )}

            <div className="mt-4 max-h-48 overflow-y-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)] p-2">
              {selectedLibrary.files.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                  No files in this library yet.
                </p>
              ) : (
                <ul className="space-y-1">
                  {selectedLibrary.files.map((file, idx) => (
                    <li
                      key={`${file}-${idx}`}
                      className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)]"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="size-3.5 shrink-0 text-[var(--text-muted)]" />
                        <span className="truncate">{file}</span>
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${file}`}
                        onClick={() => handleRemoveFile(selectedLibrary.id, idx)}
                        className="text-[var(--text-muted)] hover:text-[#ef4444] cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-[var(--border-default)] pt-4">
              <TactileButton
                variant="primary"
                size="sm"
                onClick={() => {
                  onRunPrompt(`Search my "${selectedLibrary.name}" library and summarize the key takeaways.`);
                  setSelectedLibraryId(null);
                }}
              >
                <Play className="size-3.5" />
                <span>Use in chat</span>
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
