import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileText,
  MessageSquare,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
  Upload,
} from '../PixelIcons';
import {
  ChatThread,
  ModelId,
  ProjectFile,
  ProjectItem,
} from '../../data/workspaceData';
import { ChatComposer } from './ChatComposer';
import { POPOVER_TRANSITION, TAB_PANEL_MOTION } from '../../data/motionTokens';

interface ProjectViewProps {
  project: ProjectItem;
  threads: ChatThread[];
  onSelectThread: (threadId: string) => void;
  composerValue: string;
  onComposerChange: (val: string) => void;
  onSendMessage: (prompt: string) => void;
  model: ModelId;
  onModelChange: (model: ModelId) => void;
  enabledTools: string[];
  onToggleTool: (toolId: string) => void;
  onRenameProject: (projectId: string, nextName: string) => void;
  onUpdateDescription: (projectId: string, nextDescription: string) => void;
  onDeleteProject: (projectId: string) => void;
  onAddFile: (projectId: string, file: ProjectFile) => void;
  onRemoveFile: (projectId: string, fileId: string) => void;
  onOpenFullVoice?: () => void;
}

/**
 * Large two-tone project folder glyph matching the Soodoh Work project header
 * in both Dark and Light themes.
 */
function ProjectFolderHeroIcon() {
  return (
    <svg
      width="44"
      height="36"
      viewBox="0 0 44 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M4.5 7.5C4.5 5.84315 5.84315 4.5 7.5 4.5H15.8C16.65 4.5 17.46 4.86 18.03 5.49L20.22 7.91C20.79 8.54 21.6 8.9 22.45 8.9H36.5C38.1569 8.9 39.5 10.2431 39.5 11.9V28.5C39.5 30.1569 38.1569 31.5 36.5 31.5H7.5C5.84315 31.5 4.5 30.1569 4.5 28.5V7.5Z"
        className="fill-[#e6e5df] stroke-[#4b4b47] dark:fill-[#737378] dark:stroke-[#d4d4d8]"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Pixel-art Soodoh Cat peeking from geometric tiles & flanking diamonds,
 * tuned for crisp visual harmony in both Dark and Light themes.
 */
function ProjectEmptyCatIllustration() {
  return (
    <svg
      width="156"
      height="98"
      viewBox="0 0 156 98"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="select-none"
    >
      {/* Left small tilted diamond */}
      <rect
        x="24"
        y="48"
        width="19"
        height="19"
        transform="rotate(45 33.5 57.5)"
        className="fill-[#dcdad2] dark:fill-[#5a5850]"
      />

      {/* Right larger tilted diamond */}
      <rect
        x="105"
        y="30"
        width="30"
        height="30"
        transform="rotate(45 120 45)"
        className="fill-[#d5d3ca] dark:fill-[#4d4b44]"
      />

      {/* Center 2x2 geometric tile backdrop */}
      {/* Top-left tile (deepest neutral) */}
      <rect
        x="48"
        y="12"
        width="30"
        height="36"
        className="fill-[#d9d8d2] dark:fill-[#121213]"
      />
      {/* Top-right tile (warm medium tone) */}
      <rect
        x="78"
        y="12"
        width="30"
        height="36"
        className="fill-[#e4e2da] dark:fill-[#4a4840]"
      />
      {/* Bottom-left tile (muted warm stone) */}
      <rect
        x="48"
        y="48"
        width="30"
        height="36"
        className="fill-[#cbc9c0] dark:fill-[#3e3d37]"
      />
      {/* Bottom-right tile (lighter warm stone) */}
      <rect
        x="78"
        y="48"
        width="30"
        height="36"
        className="fill-[#bfbdb4] dark:fill-[#68665e]"
      />

      {/* Subtle corner accent pixels around the center seam */}
      <rect x="48" y="46" width="3" height="3" className="fill-[#1a1a19] dark:fill-[#f3f3f4]" />
      <rect x="105" y="81" width="3" height="3" className="fill-[#1a1a19] dark:fill-[#f3f3f4]" />

      {/* Pixel-art Soodoh Cat sitting on the right tile seam */}
      <g shapeRendering="crispEdges">
        {/* Cat ears */}
        <rect x="85" y="34" width="2" height="4" fill="#181819" />
        <rect x="87" y="36" width="2" height="2" fill="#f7f7f5" />
        <rect x="93" y="34" width="2" height="4" fill="#181819" />
        <rect x="91" y="36" width="2" height="2" fill="#f7f7f5" />

        {/* Cat head (crisp white pixel body with dark outline) */}
        <rect x="83" y="38" width="14" height="10" fill="#f7f7f5" />
        <rect x="81" y="40" width="2" height="6" fill="#181819" />
        <rect x="97" y="40" width="2" height="6" fill="#181819" />

        {/* Eyes & nose */}
        <rect x="85" y="41" width="2" height="2" fill="#181819" />
        <rect x="91" y="41" width="2" height="2" fill="#181819" />
        <rect x="88" y="44" width="2" height="1.5" fill="#fa500f" />

        {/* Whiskers */}
        <rect x="78" y="43" width="3" height="1" fill="#d4d4d0" />
        <rect x="99" y="43" width="3" height="1" fill="#d4d4d0" />

        {/* Soodoh orange scarf / collar */}
        <rect x="83" y="47" width="12" height="2" fill="#fa500f" />
        <rect x="87" y="49" width="3" height="2" fill="#fa500f" />

        {/* Cat torso + curled tail */}
        <rect x="89" y="49" width="12" height="9" fill="#f7f7f5" />
        <rect x="95" y="42" width="6" height="7" fill="#f7f7f5" />
        <rect x="101" y="44" width="3" height="8" fill="#e5e5e2" />
        <rect x="101" y="52" width="2" height="4" fill="#181819" />
        {/* Paws */}
        <rect x="87" y="55" width="3" height="3" fill="#e5e5e2" />
        <rect x="93" y="56" width="3" height="3" fill="#e5e5e2" />
        <rect x="99" y="56" width="3" height="3" fill="#e5e5e2" />
      </g>
    </svg>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProjectView({
  project,
  threads,
  onSelectThread,
  composerValue,
  onComposerChange,
  onSendMessage,
  model,
  onModelChange,
  enabledTools,
  onToggleTool,
  onRenameProject,
  onUpdateDescription,
  onDeleteProject,
  onAddFile,
  onRemoveFile,
  onOpenFullVoice,
}: ProjectViewProps) {
  const [activeTab, setActiveTab] = useState<'chats' | 'files'>('chats');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(project.name);
  const [editingDescription, setEditingDescription] = useState(false);
  const [descDraft, setDescDraft] = useState(project.description);

  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameDraft(project.name);
    setDescDraft(project.description);
    setEditingName(false);
    setEditingDescription(false);
    setSearchQuery('');
  }, [project.id, project.name, project.description]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [threads, searchQuery]);

  const files = project.files ?? [];
  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => f.name.toLowerCase().includes(q));
  }, [files, searchQuery]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files;
    if (!picked || picked.length === 0) return;
    Array.from(picked).forEach((file, idx) => {
      onAddFile(project.id, {
        id: `pfile-${Date.now()}-${idx}`,
        name: file.name,
        size: formatFileSize(file.size),
        addedAt: 'Just now',
      });
    });
    e.target.value = '';
  };

  const commitName = () => {
    if (nameDraft.trim()) {
      onRenameProject(project.id, nameDraft.trim());
    } else {
      setNameDraft(project.name);
    }
    setEditingName(false);
  };

  const commitDescription = () => {
    onUpdateDescription(project.id, descDraft.trim());
    setEditingDescription(false);
  };

  return (
    <div
      data-project-view={project.id}
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain soodoh-scrollbar"
    >
      <div className="flex min-h-full w-full flex-col px-4 sm:px-6 pt-2 md:pt-[52px]">
        <div className="mx-auto flex min-h-0 w-full flex-1 flex-col pt-3 md:pt-6 pb-0 md:pb-12 max-w-[768px]">
          {/* Project Header */}
          <header className="flex w-full shrink-0 flex-col pb-4 md:pb-6 text-[var(--text-default)]">
            <div className="flex flex-col gap-4 md:gap-6">
              {/* Top Icon + Title + Subtitle + Actions */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center shrink-0">
                  <div className="flex size-12 shrink-0 items-center justify-start rounded-md">
                    <ProjectFolderHeroIcon />
                  </div>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    {editingName ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitName();
                        }}
                      >
                        <input
                          type="text"
                          value={nameDraft}
                          onChange={(e) => setNameDraft(e.target.value)}
                          onBlur={commitName}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setNameDraft(project.name);
                              setEditingName(false);
                            }
                          }}
                          autoFocus
                          aria-label="Project name"
                          className="h-9 w-full max-w-sm rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2.5 text-2xl font-medium text-[var(--text-default)] focus:outline-none"
                        />
                      </form>
                    ) : (
                      <h1 className="text-2xl leading-[2rem] font-medium tracking-[-0.015em] text-[var(--text-default)] truncate">
                        {project.name}
                      </h1>
                    )}

                    {editingDescription ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitDescription();
                        }}
                      >
                        <input
                          type="text"
                          value={descDraft}
                          onChange={(e) => setDescDraft(e.target.value)}
                          onBlur={commitDescription}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setDescDraft(project.description);
                              setEditingDescription(false);
                            }
                          }}
                          autoFocus
                          aria-label="Project description"
                          placeholder="Add a description for this project..."
                          className="h-8 w-full max-w-md rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-2.5 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none"
                        />
                      </form>
                    ) : (
                      <p className="min-w-0 text-sm leading-[1.25rem] text-[var(--text-muted)] line-clamp-2">
                        {project.description || 'Use projects to organize chats.'}
                      </p>
                    )}
                  </div>

                  {/* Header Right 3-Dot Actions */}
                  <div className="relative flex shrink-0 items-center" ref={menuRef}>
                    <button
                      type="button"
                      aria-label="More options"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      onClick={() => setMenuOpen((v) => !v)}
                      className={`apple-press flex size-8 items-center justify-center rounded-md text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
                        menuOpen
                          ? 'bg-[var(--state-ghost-press)]'
                          : 'hover:bg-[var(--state-ghost-hover)]'
                      }`}
                    >
                      <MoreVertical className="size-4 stroke-[1.75]" />
                    </button>

                    <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        key="project-options-menu"
                        {...POPOVER_TRANSITION}
                        style={{ transformOrigin: 'top right' }}
                        role="menu"
                        aria-label="Project actions"
                        className="absolute right-0 top-10 z-50 w-48 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1 shadow-xl"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            setNameDraft(project.name);
                            setEditingName(true);
                          }}
                          className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                        >
                          <Pencil className="size-4 text-[var(--text-muted)] stroke-[1.65]" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            setDescDraft(project.description);
                            setEditingDescription(true);
                          }}
                          className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                        >
                          <FileText className="size-4 text-[var(--text-muted)] stroke-[1.65]" />
                          <span>Edit description</span>
                        </button>
                        <div className="-mx-1 my-1 h-px bg-[var(--border-default)]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onDeleteProject(project.id);
                          }}
                          className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[#ef4444] hover:bg-[#ef4444]/10 cursor-pointer"
                        >
                          <Trash2 className="size-4 stroke-[1.65]" />
                          <span>Delete</span>
                        </button>
                      </motion.div>
                    )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Tabs (Chats / Files) + Soft Search Input */}
              <div className="flex min-w-0 flex-col gap-5">
                <div
                  role="tablist"
                  aria-label="Project sections"
                  className="flex w-fit items-center gap-3"
                >
                  {(['chats', 'files'] as const).map((tab) => {
                    const selected = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab)}
                        className={`relative inline-flex h-8 shrink-0 items-center justify-center rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
                          selected
                            ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-default)]'
                        }`}
                      >
                        {tab === 'chats' ? 'Chats' : 'Files'}
                      </button>
                    );
                  })}
                </div>

                {/* Full-width Soft Search Bar */}
                <div className="flex h-[38px] w-full items-center gap-2.5 rounded-md border border-transparent bg-[var(--bg-input-soft)] px-3 transition-colors focus-within:border-[var(--border-darker)] focus-within:bg-[var(--bg-input)]">
                  <Search className="size-4 shrink-0 text-[var(--text-muted)] stroke-[1.75]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label={activeTab === 'chats' ? 'Search chats' : 'Search files'}
                    placeholder={activeTab === 'chats' ? 'Search chats' : 'Search files'}
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                </div>
              </div>
            </div>
          </header>

          {/* Main Tab Content + Sticky Bottom Composer */}
          <div className="min-h-0 w-full grow shrink-0 md:-mb-12 flex flex-col pb-0">
            <motion.div
              key={`project-tab-${activeTab}`}
              {...TAB_PANEL_MOTION}
              className="flex flex-1 flex-col mb-3 md:mb-4"
            >
              {activeTab === 'chats' ? (
                filteredThreads.length === 0 ? (
                  <div className="flex min-h-[max(100%,13rem)] sm:min-h-[max(100%,18rem)] w-full flex-col items-center justify-center p-4 sm:p-9">
                    <div className="flex max-w-[480px] flex-col items-center gap-5 text-center">
                      <ProjectEmptyCatIllustration />
                      <div className="flex flex-col gap-2">
                        <h2 className="text-2xl leading-[2rem] font-medium tracking-[-0.015em] text-[var(--text-default)]">
                          {searchQuery.trim() ? 'No matching conversations' : 'No conversations yet'}
                        </h2>
                        <p className="text-sm leading-[1.25rem] text-[var(--text-subtle)]">
                          {searchQuery.trim()
                            ? `No chats in "${project.name}" match "${searchQuery.trim()}".`
                            : "Every big idea starts with a chat. What's yours? Let's talk!"}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0 pt-1">
                    {filteredThreads.map((thread) => {
                      const lastMsg = thread.messages[thread.messages.length - 1];
                      return (
                        <li key={thread.id}>
                          <button
                            type="button"
                            onClick={() => onSelectThread(thread.id)}
                            className="flex w-full items-start justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 text-left transition-colors hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <MessageSquare className="mt-0.5 size-4 shrink-0 text-[var(--text-muted)] stroke-[1.65]" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[var(--text-default)]">
                                  {thread.title}
                                </p>
                                {lastMsg && (
                                  <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                                    {lastMsg.content.replace(/[#*_`>-]/g, ' ').trim()}
                                  </p>
                                )}
                              </div>
                            </div>
                            <span className="shrink-0 text-xs text-[var(--text-hint)]">
                              {lastMsg?.timestamp ?? ''}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )
              ) : (
                /* Files Tab */
                <div className="flex flex-1 flex-col">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFilePick}
                    className="hidden"
                    aria-label="Upload project files"
                  />

                  {filteredFiles.length === 0 ? (
                    <div className="flex min-h-[max(100%,15rem)] sm:min-h-[max(100%,20rem)] w-full flex-col items-center justify-center p-4 sm:p-9">
                      <div className="flex max-w-[440px] flex-col items-center gap-4 text-center">
                        <div className="flex size-12 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-muted)]">
                          <FileText className="size-5 stroke-[1.65]" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <h2 className="text-xl leading-7 font-medium text-[var(--text-default)]">
                            {searchQuery.trim() ? 'No matching files' : 'No files added yet'}
                          </h2>
                          <p className="text-sm leading-5 text-[var(--text-subtle)]">
                            Add documents, notes, or specs to ground every chat in this project.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-1 inline-flex h-9 items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 text-sm font-medium text-[var(--text-default)] transition-colors hover:bg-[var(--state-soft)] cursor-pointer"
                        >
                          <Upload className="size-4 stroke-[1.75]" />
                          <span>Upload files</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[var(--text-muted)]">
                          {filteredFiles.length} {filteredFiles.length === 1 ? 'file' : 'files'}
                        </span>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-default)] transition-colors hover:bg-[var(--state-soft)] cursor-pointer"
                        >
                          <Upload className="size-3.5 stroke-[1.75]" />
                          <span>Upload files</span>
                        </button>
                      </div>

                      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                        {filteredFiles.map((file) => (
                          <li
                            key={file.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-2.5"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <FileText className="size-4 shrink-0 text-[var(--text-muted)]" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[var(--text-default)]">
                                  {file.name}
                                </p>
                                <p className="text-xs text-[var(--text-muted)]">
                                  {file.size} · {file.addedAt}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${file.name}`}
                              onClick={() => onRemoveFile(project.id, file.id)}
                              className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444] cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </motion.div>

            {/* Bottom Sticky Composer matching reference spacing & gradient fade */}
            <div className="sticky bottom-0 z-30 -mx-4 sm:-mx-6 bg-[var(--bg-subtle)] px-3.5 sm:px-6 pb-[max(14px,env(safe-area-inset-bottom))] md:pb-5 pt-2 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-[linear-gradient(to_top,var(--bg-subtle),transparent)]">
              <div className="relative mx-auto w-full min-w-0 max-w-[50.625rem]">
                <ChatComposer
                  value={composerValue}
                  onChange={onComposerChange}
                  onSubmit={onSendMessage}
                  model={model}
                  onModelChange={onModelChange}
                  enabledTools={enabledTools}
                  onToggleTool={onToggleTool}
                  onOpenFullVoice={onOpenFullVoice}
                  placeholder="Type / for quick access"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
