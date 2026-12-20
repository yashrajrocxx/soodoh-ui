import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  Check,
  ChevronDown,
  FileUp,
  FlaskConical,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from '../../PixelIcons';
import {
  APPLE_SNAPPY_SPRING,
  BACKDROP_TRANSITION,
  CHECK_POP_MOTION,
  MODAL_TRANSITION,
  POPOVER_TRANSITION,
} from '../../../data/motionTokens';
import { TactileButton } from '../../ui/TactileButton';
import { DropdownMenu, DropdownMenuItem } from '../../ui/DropdownMenu';

export interface SkillItem {
  id: string;
  name: string;
  description: string;
  instructions: string;
  source: 'soodoh' | 'user' | 'shared';
  enabled: boolean;
}

const INITIAL_SKILLS: SkillItem[] = [
  {
    id: 'setup-knowledge',
    name: 'Set up my Knowledge',
    description:
      "Onboard or broadly enrich a user's Knowledge Base by demonstrating its value through a short adaptive interview. Use for setup, bootstrap, refresh, or interview requests, not ordinary single-item Knowledge updates.",
    instructions:
      'Run a concise 4-question adaptive interview covering role, active projects, recurring deliverables, and communication preferences, then propose structured Personal Knowledge entries for approval.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'discover-knowledge',
    name: 'Discover Knowledge',
    description:
      "Explain what Knowledge is and how it helps through a short save, recall, and cleanup demo, then offer to build the user's Knowledge. Use when the user asks what Knowledge is, how it works, or how it can help them.",
    instructions:
      'Demonstrate saving a preference, recalling it in a follow-up answer, and showing how the user can edit or delete any saved insight at any time.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'sanitize-knowledge',
    name: 'Sanitize my Knowledge',
    description:
      'Sanitize Personal Knowledge by finding unsafe, stale, conflicting, duplicated, poorly organized, or non-reusable content and proposing careful fixes. Use for a broad Knowledge cleanup, not connector import or adding one fact.',
    instructions:
      'Audit existing Personal Knowledge entries for contradictions, outdated dates, duplicates, and sensitive information, then present a grouped cleanup plan.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'build-knowledge-connectors',
    name: 'Build my Knowledge from Connectors',
    description:
      'Set up or enrich Personal Knowledge from connected Notion, Slack, Gmail, Google Drive, Outlook, and SharePoint sources. Use when the user wants Soodoh to build broader Knowledge from their connected work apps.',
    instructions:
      'Inspect connected work apps for recurring projects, key collaborators, and team norms, summarizing candidate Knowledge facts for user confirmation.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'create-skill-knowledge',
    name: 'Create a Skill from my Knowledge',
    description:
      'Turn a repeatable workflow already supported by Personal Knowledge into a reusable Skill. Use when Knowledge contains enough stable process, preference, and output guidance to automate recurring work; do not create Skills from isolated facts or transient context.',
    instructions:
      'Identify repeated workflow patterns in Knowledge and draft a structured Skill specification with clear trigger phrases, steps, and output format.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'challenge-my-thinking',
    name: 'challenge-my-thinking',
    description:
      'Use this skill when the user wants to pressure-test their thinking. Triggers on "challenge this", "poke holes", "what am I missing", "devil\'s advocate", "stress test this", "what are the risks", or when the user presents a plan or proposal that would benefit from critical examination.',
    instructions:
      'Examine assumptions, hidden dependencies, second-order risks, and strongest counterarguments concisely, ending with 3 concrete ways to strengthen the plan.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'executive-brief',
    name: 'Executive Brief Generator',
    description:
      'Distill complex documents, threads, or project updates into a crisp one-page leadership memo with headline recommendation, key trade-offs, and next decisions.',
    instructions:
      'Format output with Context (2 lines), Recommendation, Options & Trade-offs table, and Owners/Deadlines.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'meeting-notes-actions',
    name: 'Meeting Notes to Actions',
    description:
      'Convert raw call transcripts or rough notes into structured decisions, owner-assigned action items, open questions, and a ready-to-send recap.',
    instructions:
      'Extract concrete commitments with owner and target date, separating confirmed decisions from open questions.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'weekly-status-digest',
    name: 'Weekly Status Digest',
    description:
      'Synthesize weekly progress across projects into shipped wins, in-flight milestones, blockers needing escalation, and next week priorities.',
    instructions:
      'Keep each bullet outcome-oriented and highlight blockers with the exact decision or unblock needed.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'competitive-landscape',
    name: 'Competitive Landscape Brief',
    description:
      'Compare positioning, pricing tiers, core capabilities, and recent launches across a set of competitors in an objective comparison matrix.',
    instructions:
      'Present a comparison table followed by differentiation opportunities and evidence gaps to verify.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'prd-gap-check',
    name: 'PRD Review & Gap Check',
    description:
      'Review a product requirement document for ambiguous acceptance criteria, missing edge cases, telemetry blind spots, and rollout risks.',
    instructions:
      'Group findings by Blocking Gaps, Edge Cases, and Clarifying Questions for engineering and design.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'release-notes-drafter',
    name: 'Release Notes Drafter',
    description:
      'Turn merged pull requests or changelog bullets into clear customer-facing release notes grouped by new features, improvements, and fixes.',
    instructions:
      'Translate internal implementation terms into customer-visible outcomes with concise scannable headings.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'sql-query-optimizer',
    name: 'SQL Query Optimizer',
    description:
      'Analyze slow SQL queries, identify full table scans or redundant joins, and propose indexed, readable rewrites with explanation.',
    instructions:
      'Inspect filter selectivity, join order, and CTE materialization before proposing an equivalent optimized query.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'pr-risk-audit',
    name: 'Pull Request Risk Audit',
    description:
      'Inspect a code diff for concurrency hazards, error-handling gaps, security issues, backwards-compatibility breaks, and missing test coverage.',
    instructions:
      'Prioritize findings by severity and suggest minimal targeted diffs rather than broad stylistic rewrites.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'customer-follow-up',
    name: 'Customer Follow-Up Email',
    description:
      'Draft a warm, crisp post-call follow-up summarizing agreed goals, attached resources, and concrete next steps with proposed dates.',
    instructions:
      'Match the user tone, avoid filler phrases, and keep the email under 160 words with clear bulleted next steps.',
    source: 'soodoh',
    enabled: true,
  },
  {
    id: 'quarterly-planning',
    name: 'Quarterly Planning Outline',
    description:
      'Structure quarterly OKRs, key initiatives, capacity assumptions, and dependency checkpoints for cross-functional team alignment.',
    instructions:
      'Connect each objective to measurable key results, explicit non-goals, and mid-quarter review checkpoints.',
    source: 'soodoh',
    enabled: true,
  },
];

const SHARED_SKILLS: SkillItem[] = [
  {
    id: 'shared-brand-voice',
    name: 'Workspace Brand Voice',
    description:
      'Apply Default Workspace editorial style, concise phrasing, and formatting standards to external announcements and blog drafts.',
    instructions: 'Use active voice, short paragraphs, and clear concrete examples without hype.',
    source: 'shared',
    enabled: true,
  },
  {
    id: 'shared-incident-postmortem',
    name: 'Incident Postmortem Writer',
    description:
      'Generate blameless postmortem documents with timeline, root cause analysis, customer impact, and tracked remediation items.',
    instructions: 'Follow blameless engineering language and link each contributing factor to an owner-backed action.',
    source: 'shared',
    enabled: false,
  },
];

type SkillsTab = 'my' | 'shared';
type ScopeFilter = 'all' | 'enabled' | 'disabled' | 'soodoh' | 'user';

const SCOPE_LABELS: Record<ScopeFilter, string> = {
  all: 'All',
  enabled: 'Enabled',
  disabled: 'Disabled',
  soodoh: 'Created by Soodoh',
  user: 'Created by you',
};

interface SkillsViewProps {
  onRunPrompt: (prompt: string) => void;
}

export function SkillsView({ onRunPrompt }: SkillsViewProps) {
  const [skills, setSkills] = useState<SkillItem[]>([...INITIAL_SKILLS, ...SHARED_SKILLS]);
  const [activeTab, setActiveTab] = useState<SkillsTab>('my');
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [scopeOpen, setScopeOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [showAllSoodoh, setShowAllSoodoh] = useState(false);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftInstructions, setDraftInstructions] = useState('');
  const [formError, setFormError] = useState('');

  const scopeRef = useRef<HTMLDivElement>(null);
  const importRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (scopeRef.current && !scopeRef.current.contains(e.target as Node)) {
        setScopeOpen(false);
      }
      if (importRef.current && !importRef.current.contains(e.target as Node)) {
        setImportOpen(false);
      }
      setOpenRowMenuId(null);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skills.filter((item) => {
      if (activeTab === 'my' && item.source === 'shared') return false;
      if (activeTab === 'shared' && item.source !== 'shared') return false;
      if (scopeFilter === 'enabled' && !item.enabled) return false;
      if (scopeFilter === 'disabled' && item.enabled) return false;
      if (scopeFilter === 'soodoh' && item.source !== 'soodoh') return false;
      if (scopeFilter === 'user' && item.source !== 'user') return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [skills, activeTab, scopeFilter, searchQuery]);

  const userSkills = filteredSkills.filter((s) => s.source === 'user');
  const soodohSkills = filteredSkills.filter((s) => s.source === 'soodoh');
  const sharedSkills = filteredSkills.filter((s) => s.source === 'shared');

  const isSearchingOrFiltering = searchQuery.trim().length > 0 || scopeFilter !== 'all';
  const visibleSoodohSkills =
    showAllSoodoh || isSearchingOrFiltering ? soodohSkills : soodohSkills.slice(0, 6);
  const hasMoreSoodoh = !showAllSoodoh && !isSearchingOrFiltering && soodohSkills.length > 6;

  const toggleSkill = (id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
    setSelectedSkill((curr) => (curr && curr.id === id ? { ...curr, enabled: !curr.enabled } : curr));
  };

  const deleteSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    if (selectedSkill?.id === id) setSelectedSkill(null);
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const name = draftName.trim();
    const description = draftDescription.trim();
    if (!name || !description) {
      setFormError('Please provide both a skill name and description.');
      return;
    }
    const created: SkillItem = {
      id: `user-skill-${Date.now()}`,
      name,
      description,
      instructions: draftInstructions.trim() || description,
      source: 'user',
      enabled: true,
    };
    setSkills((prev) => [created, ...prev]);
    setDraftName('');
    setDraftDescription('');
    setDraftInstructions('');
    setFormError('');
    setActiveTab('my');
    setCreateOpen(false);
  };

  const handleImportTemplate = () => {
    const imported: SkillItem = {
      id: `imported-skill-${Date.now()}`,
      name: 'Board Update Synthesizer',
      description:
        'Compile monthly metrics, product highlights, and key risks into a crisp board-ready narrative.',
      instructions:
        'Summarize KPI movements, highlight 3 key wins and 2 risks with mitigation owners.',
      source: 'user',
      enabled: true,
    };
    setSkills((prev) => [imported, ...prev]);
    setActiveTab('my');
    setImportOpen(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const baseName = file.name.replace(/\.(md|txt|json)$/i, '');
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result.trim() : '';
      const imported: SkillItem = {
        id: `file-skill-${Date.now()}`,
        name: baseName || 'Imported Skill',
        description:
          content.slice(0, 180) || `Imported reusable instructions from ${file.name}.`,
        instructions: content || `Instructions imported from ${file.name}.`,
        source: 'user',
        enabled: true,
      };
      setSkills((prev) => [imported, ...prev]);
      setActiveTab('my');
    };
    reader.readAsText(file);
    e.target.value = '';
    setImportOpen(false);
  };

  const renderSkillRow = (skill: SkillItem) => {
    const isMenuOpen = openRowMenuId === skill.id;
    return (
      <div
        key={skill.id}
        className="group relative flex min-h-14 py-2.5 sm:py-0 sm:h-14 items-center gap-3 rounded-lg px-2.5 transition-colors hover:bg-[var(--state-ghost-hover)]"
      >
        <button
          type="button"
          onClick={() => setSelectedSkill(skill)}
          className="flex min-w-0 flex-1 items-start sm:items-center gap-3 text-left cursor-pointer focus-visible:outline-none"
        >
          <FlaskConical className="mt-0.5 sm:mt-0 size-4 shrink-0 text-[var(--text-subtle)] stroke-[1.75]" />
          <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5">
            <span className="truncate sm:shrink-0 text-[13.5px] font-medium text-[var(--text-default)]">
              {skill.name}
            </span>
            <span className="min-w-0 flex-1 line-clamp-1 text-xs sm:text-[13.5px] text-[var(--text-subtle)]/85">
              {skill.description}
            </span>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-label={`More actions for ${skill.name}`}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={(e) => {
                e.stopPropagation();
                setOpenRowMenuId(isMenuOpen ? null : skill.id);
              }}
              className={`flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-soft)] hover:text-[var(--text-default)] transition-opacity cursor-pointer ${
                isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
              }`}
            >
              <MoreHorizontal className="size-4" />
            </button>

            <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                key={`skill-row-menu-${skill.id}`}
                {...POPOVER_TRANSITION}
                style={{ transformOrigin: 'top right' }}
                role="menu"
                onMouseDown={(e) => e.stopPropagation()}
                className="absolute right-0 top-8 z-40 w-40 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] p-1 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onRunPrompt(`Use the "${skill.name}" skill to help me right now.`);
                    setOpenRowMenuId(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <Play className="size-3.5 text-[var(--text-muted)]" />
                  <span>Use in chat</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSelectedSkill(skill);
                    setOpenRowMenuId(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <FlaskConical className="size-3.5 text-[var(--text-muted)]" />
                  <span>View details</span>
                </button>
                {skill.source === 'user' && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      deleteSkill(skill.id);
                      setOpenRowMenuId(null);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[#ef4444] hover:bg-[#ef4444]/10 cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </motion.div>
            )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={skill.enabled}
            aria-label={`Toggle ${skill.name}`}
            onClick={() => toggleSkill(skill.id)}
            className={`relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fa500f]/40 ${
              skill.enabled ? 'bg-[var(--switch-on)] justify-end' : 'bg-[var(--state-soft-hover)] justify-start'
            }`}
          >
            <motion.span
              layout
              transition={APPLE_SNAPPY_SPRING}
              className={`block size-[14px] rounded-full ${
                skill.enabled
                  ? 'bg-[var(--switch-knob-on)]'
                  : 'bg-[var(--text-muted)] dark:bg-[#8e8e93]'
              }`}
            />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
            Skills
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
            Skills are instructions Soodoh can reuse. Set them up once, then call on them anytime.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.txt,.json"
            onChange={handleFileImport}
            className="hidden"
          />
          <div className="relative" ref={importRef}>
            <TactileButton
              variant="soft"
              size="sm"
              aria-haspopup="menu"
              aria-expanded={importOpen}
              data-popup-trigger=""
              data-state={importOpen ? 'open' : 'closed'}
              onClick={() => setImportOpen((v) => !v)}
            >
              Import
            </TactileButton>

            <AnimatePresence>
              {importOpen && (
                <DropdownMenu
                  key="skills-import-menu"
                  transformOrigin="top right"
                  aria-label="Import skill options"
                  className="absolute left-0 sm:left-auto sm:right-0 top-10 z-40 w-56 max-w-[calc(100vw-2rem)]"
                >
                  <DropdownMenuItem
                    icon={<FileUp className="size-4" />}
                    label="Import from file (.md)"
                    onClick={() => fileInputRef.current?.click()}
                  />
                  <DropdownMenuItem
                    icon={<FlaskConical className="size-4" />}
                    label="Import starter template"
                    onClick={handleImportTemplate}
                  />
                </DropdownMenu>
              )}
            </AnimatePresence>
          </div>

          <TactileButton
            variant="primary"
            size="sm"
            onClick={() => {
              setFormError('');
              setCreateOpen(true);
            }}
          >
            <Plus className="size-4 stroke-[2]" />
            <span>New skill</span>
          </TactileButton>
        </div>
      </div>

      {/* Tabs Row */}
      <div role="tablist" aria-label="Skill categories" className="mt-5 flex items-center gap-1.5">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'my'}
          onClick={() => setActiveTab('my')}
          className={`h-8 rounded-md px-3 text-[13.5px] font-medium transition-colors cursor-pointer ${
            activeTab === 'my'
              ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
              : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
          }`}
        >
          My Skills
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'shared'}
          onClick={() => setActiveTab('shared')}
          className={`h-8 rounded-md px-3 text-[13.5px] font-medium transition-colors cursor-pointer ${
            activeTab === 'shared'
              ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
              : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
          }`}
        >
          Shared
        </button>
      </div>

      {/* Search + Scope Filter Row */}
      <div className="mt-4 flex items-center gap-2 sm:gap-2.5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for skills"
            aria-label="Search for skills"
            className="h-[38px] w-full rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] pl-9 pr-8 text-[13.5px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-darker)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear skills search"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="relative shrink-0" ref={scopeRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={scopeOpen}
            aria-label="Filter skills"
            onClick={() => setScopeOpen((v) => !v)}
            className="apple-press-soft flex h-[38px] min-w-[88px] max-w-[136px] sm:max-w-none items-center justify-between gap-2 rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] px-3 text-[13.5px] font-medium text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
          >
            <span className="truncate">{SCOPE_LABELS[scopeFilter]}</span>
            <ChevronDown
              className={`size-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                scopeOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
          {scopeOpen && (
            <motion.div
              key="skills-scope-menu"
              {...POPOVER_TRANSITION}
              style={{ transformOrigin: 'top right' }}
              role="menu"
              className="absolute right-0 top-11 z-40 w-48 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-xl"
            >
              {(Object.keys(SCOPE_LABELS) as ScopeFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={scopeFilter === key}
                  onClick={() => {
                    setScopeFilter(key);
                    setScopeOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <span>{SCOPE_LABELS[key]}</span>
                  {scopeFilter === key && (
                    <motion.span {...CHECK_POP_MOTION} className="inline-flex">
                      <Check className="size-3.5 text-[#fa500f]" />
                    </motion.span>
                  )}
                </button>
              ))}
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>

      {/* Skills Groups */}
      <div className="mt-6 space-y-6">
        {activeTab === 'my' ? (
          <>
            {userSkills.length > 0 && (
              <section>
                <div className="mb-1.5 px-1 text-[13px] font-medium">
                  <span className="text-[var(--text-subtle)]">Created by you</span>{' '}
                  <span className="text-[var(--text-muted)]">{userSkills.length}</span>
                </div>
                <div className="flex flex-col">{userSkills.map(renderSkillRow)}</div>
              </section>
            )}

            {soodohSkills.length > 0 && (
              <section>
                <div className="mb-1.5 px-1 text-[13px] font-medium">
                  <span className="text-[var(--text-subtle)]">Created by Soodoh</span>{' '}
                  <span className="text-[var(--text-muted)]">{soodohSkills.length}</span>
                </div>
                <div className="flex flex-col">{visibleSoodohSkills.map(renderSkillRow)}</div>

                {hasMoreSoodoh && (
                  <button
                    type="button"
                    onClick={() => setShowAllSoodoh(true)}
                    className="mt-1 inline-flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[13.5px] text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                  >
                    <ArrowDown className="size-4" />
                    <span>Load more</span>
                  </button>
                )}
              </section>
            )}

            {userSkills.length === 0 && soodohSkills.length === 0 && (
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] px-6 py-10 text-center">
                <p className="text-sm font-medium text-[var(--text-default)]">No matching skills</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Try clearing your search or create a new skill for your workflow.
                </p>
              </div>
            )}
          </>
        ) : (
          <section>
            <div className="mb-1.5 px-1 text-[13px] font-medium">
              <span className="text-[var(--text-subtle)]">Shared in Default Workspace</span>{' '}
              <span className="text-[var(--text-muted)]">{sharedSkills.length}</span>
            </div>
            {sharedSkills.length > 0 ? (
              <div className="flex flex-col">{sharedSkills.map(renderSkillRow)}</div>
            ) : (
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] px-6 py-10 text-center">
                <p className="text-sm font-medium text-[var(--text-default)]">
                  No shared skills match your filter
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Create New Skill Modal */}
      <AnimatePresence>
      {createOpen && (
        <motion.div
          key="create-skill-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setCreateOpen(false)}
        >
          <motion.div
            key="create-skill-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label="New skill"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-default)]">New skill</h2>
              <button
                type="button"
                aria-label="Close new skill dialog"
                onClick={() => setCreateOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Define reusable guidance Soodoh can trigger automatically or on demand.
            </p>

            <form onSubmit={handleCreateSkill} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="skill-name-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Skill name
                </label>
                <input
                  id="skill-name-input"
                  type="text"
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    setFormError('');
                  }}
                  placeholder="e.g., Weekly Launch Checklist"
                  autoFocus
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              <div>
                <label
                  htmlFor="skill-desc-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  When to use
                </label>
                <input
                  id="skill-desc-input"
                  type="text"
                  value={draftDescription}
                  onChange={(e) => {
                    setDraftDescription(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Short trigger summary shown in your skills list"
                  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              <div>
                <label
                  htmlFor="skill-instructions-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-subtle)]"
                >
                  Instructions
                </label>
                <textarea
                  id="skill-instructions-input"
                  rows={4}
                  value={draftInstructions}
                  onChange={(e) => setDraftInstructions(e.target.value)}
                  placeholder="Step-by-step workflow instructions and expected output format..."
                  className="w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
                />
              </div>

              {formError && <p className="text-xs text-[#ef4444]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <TactileButton
                  variant="soft"
                  size="sm"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </TactileButton>
                <TactileButton type="submit" variant="primary" size="sm">
                  Create skill
                </TactileButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Skill Detail Modal */}
      <AnimatePresence>
      {selectedSkill && (
        <motion.div
          key="skill-detail-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedSkill(null)}
        >
          <motion.div
            key="skill-detail-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label={selectedSkill.name}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--state-soft)] text-[var(--text-default)]">
                  <FlaskConical className="size-4" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-default)]">
                    {selectedSkill.name}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {selectedSkill.source === 'soodoh'
                      ? 'Created by Soodoh'
                      : selectedSkill.source === 'shared'
                      ? 'Shared workspace skill'
                      : 'Created by you'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close skill details"
                onClick={() => setSelectedSkill(null)}
                className="flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="text-xs font-medium text-[var(--text-muted)]">Description</div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-subtle)]">
                  {selectedSkill.description}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-default)] p-3.5">
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  Instruction blueprint
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-default)]">
                  {selectedSkill.instructions}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between pt-3 border-t border-[var(--border-default)]">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={selectedSkill.enabled}
                  aria-label={`Toggle ${selectedSkill.name} status`}
                  onClick={() => toggleSkill(selectedSkill.id)}
                  className={`relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full p-[2px] transition-colors cursor-pointer ${
                    selectedSkill.enabled ? 'bg-[var(--switch-on)] justify-end' : 'bg-[var(--state-soft-hover)] justify-start'
                  }`}
                >
                  <motion.span
                    layout
                    transition={APPLE_SNAPPY_SPRING}
                    className={`block size-[14px] rounded-full ${
                      selectedSkill.enabled
                        ? 'bg-[var(--switch-knob-on)]'
                        : 'bg-[var(--text-muted)]'
                    }`}
                  />
                </button>
                <span className="text-xs text-[var(--text-subtle)]">
                  {selectedSkill.enabled ? 'Enabled in chats' : 'Disabled'}
                </span>
              </div>

              <TactileButton
                variant="primary"
                size="sm"
                onClick={() => {
                  onRunPrompt(`Use the "${selectedSkill.name}" skill to help me right now.`);
                  setSelectedSkill(null);
                }}
              >
                <Play className="size-3.5" />
                <span>Try in chat</span>
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
