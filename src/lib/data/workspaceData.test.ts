import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PROJECTS,
  INITIAL_THREADS,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  appendMessageToThread,
  clampSidebarWidth,
  createThreadWithMessage,
  deleteProjectById,
  deleteThreadById,
  deriveThreadTitle,
  filterAndSortThreads,
  getMatchingSlashCommands,
  moveProjectById,
  renameProjectById,
  renameThreadById,
  togglePinThread,
  updateProjectDescriptionById,
} from './workspaceData';

test('clampSidebarWidth respects min, max, and NaN fallback', () => {
  assert.equal(clampSidebarWidth(100), SIDEBAR_MIN_WIDTH);
  assert.equal(clampSidebarWidth(900), SIDEBAR_MAX_WIDTH);
  assert.equal(clampSidebarWidth(285.6), 286);
  assert.equal(clampSidebarWidth(Number.NaN), SIDEBAR_DEFAULT_WIDTH);
});

test('deriveThreadTitle trims whitespace and truncates long prompts cleanly', () => {
  assert.equal(deriveThreadTitle('   '), 'New Chat');
  assert.equal(deriveThreadTitle('Brief me on my next meeting'), 'Brief me on my next meeting');
  const long = 'Compare enterprise AI assistant offerings across security, connectors, and pricing tiers';
  const title = deriveThreadTitle(long);
  assert.ok(title.length <= 42);
  assert.ok(title.endsWith('…'));
});

test('createThreadWithMessage and appendMessageToThread build paired user and assistant messages', () => {
  const thread = createThreadWithMessage('Brief me on my next meeting', 'fast', ['calendar'], 1000);
  assert.equal(thread.messages.length, 2);
  assert.equal(thread.messages[0].role, 'user');
  assert.equal(thread.messages[1].role, 'assistant');
  assert.match(thread.messages[1].content, /Product & Engineering Sync/);

  const updated = appendMessageToThread(thread, 'Turn this into an agenda', 'reasoning', [], 2000);
  assert.equal(updated.messages.length, 4);
  assert.equal(updated.updatedAt, 2000);
  assert.equal(updated.messages[3].model, 'reasoning');
});

test('pinning, renaming, deleting, and filtering threads maintain deterministic order', () => {
  const pinned = togglePinThread(INITIAL_THREADS, INITIAL_THREADS[1].id);
  const sorted = filterAndSortThreads(pinned);
  assert.equal(sorted[0].id, INITIAL_THREADS[1].id);
  assert.equal(sorted[0].pinned, true);

  const pinnedOnly = filterAndSortThreads(pinned, { pinnedOnly: true });
  assert.equal(pinnedOnly.length, 1);

  const renamed = renameThreadById(pinned, INITIAL_THREADS[0].id, 'Enterprise Plans 2026');
  assert.equal(
    filterAndSortThreads(renamed, { query: 'enterprise plans' })[0].title,
    'Enterprise Plans 2026'
  );

  const afterDelete = deleteThreadById(renamed, INITIAL_THREADS[0].id);
  assert.equal(afterDelete.length, INITIAL_THREADS.length - 1);
});

test('getMatchingSlashCommands triggers on leading slash tokens and clears once space is typed', () => {
  assert.equal(getMatchingSlashCommands('hello').length, 0);
  assert.ok(getMatchingSlashCommands('/').length >= 4);
  const briefMatches = getMatchingSlashCommands('/br');
  assert.equal(briefMatches.length, 1);
  assert.equal(briefMatches[0].command, '/brief');
  assert.equal(getMatchingSlashCommands('/brief tomorrow').length, 0);
});

test('project helpers rename, update description, reorder safely, delete, and tag project threads', () => {
  const list = [
    INITIAL_PROJECTS[0],
    { id: 'proj-2', name: 'Q2 Launch', description: 'Launch docs', createdAt: 2000, files: [] },
  ];

  const renamed = renameProjectById(list, list[0].id, 'Research Hub');
  assert.equal(renamed[0].name, 'Research Hub');

  const described = updateProjectDescriptionById(renamed, list[0].id, 'All research threads');
  assert.equal(described[0].description, 'All research threads');

  const movedDown = moveProjectById(described, list[0].id, 'down');
  assert.equal(movedDown[1].id, list[0].id);
  assert.equal(moveProjectById(movedDown, list[0].id, 'down')[1].id, list[0].id);

  const movedUp = moveProjectById(movedDown, list[0].id, 'up');
  assert.equal(movedUp[0].id, list[0].id);
  assert.equal(moveProjectById(movedUp, list[0].id, 'up')[0].id, list[0].id);

  const afterDelete = deleteProjectById(movedUp, 'proj-2');
  assert.equal(afterDelete.length, 1);

  const projectThread = createThreadWithMessage('Summarize roadmap', 'fast', [], 3000, list[0].id);
  assert.equal(projectThread.projectId, list[0].id);
});

test('demo chat trigger and trace builders produce structured agentic steps', async () => {
  const { isDemoPrompt, buildFullDemoTrace, buildTraceForPrompt } = await import('./workspaceData');
  assert.equal(isDemoPrompt('/demo'), true);
  assert.equal(isDemoPrompt('  /DEMO  '), true);
  assert.equal(isDemoPrompt('hello world'), false);

  const demoTrace = buildFullDemoTrace('test');
  assert.ok(demoTrace.steps.some((s) => s.type === 'thought'));
  assert.ok(demoTrace.steps.some((s) => s.type === 'tool_discovery'));
  const webStep = demoTrace.steps.find((s) => s.type === 'web_search');
  assert.ok(webStep && (webStep.sources?.length ?? 0) >= 4);
  const toolStep = demoTrace.steps.find((s) => s.type === 'tool_call');
  assert.ok(toolStep && (toolStep.results?.length ?? 0) >= 1);

  const demoThread = createThreadWithMessage('/demo', 'fast', [], 4000, undefined, {
    streaming: true,
  });
  assert.equal(demoThread.title, 'Agentic Research & Briefing Demo');
  assert.equal(demoThread.messages[1].isStreaming, true);
  assert.ok((demoThread.messages[1].trace?.steps.length ?? 0) >= 4);

  const normalTrace = buildTraceForPrompt('Compare AI workspace tools', 'reasoning', ['web']);
  assert.ok(normalTrace.steps.some((s) => s.type === 'web_search'));
  assert.equal(getMatchingSlashCommands('/de')[0]?.command, '/demo');
});
