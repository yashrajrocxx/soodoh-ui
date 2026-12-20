import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROOT_NAV_ENTRY,
  entriesEqual,
  getBackTargetLabel,
  getFallbackBackEntry,
  getNavEntryLabel,
  popNavEntry,
  pruneDeletedNavEntries,
  pushNavEntry,
  replaceTopNavEntry,
  type NavEntry,
} from './navigationHistory';

const SAMPLE_THREADS = [
  { id: 't1', title: 'Roadmap Planning' },
  { id: 't2', title: 'Very Long Thread Title That Needs Truncation' },
];
const SAMPLE_PROJECTS = [{ id: 'p1', name: 'Launch Hub' }];

test('pushNavEntry ignores duplicates and caps stack depth', () => {
  const base: NavEntry[] = [ROOT_NAV_ENTRY];
  assert.equal(pushNavEntry(base, ROOT_NAV_ENTRY), base);

  const projects: NavEntry = { view: 'projects-hub', threadId: null, projectId: null };
  const s2 = pushNavEntry(base, projects);
  assert.equal(s2.length, 2);
  assert.ok(entriesEqual(s2[1], projects));

  let capped: NavEntry[] = [ROOT_NAV_ENTRY];
  for (let i = 0; i < 50; i += 1) {
    capped = pushNavEntry(
      capped,
      { view: 'chat', threadId: `t-${i}`, projectId: null },
      10
    );
  }
  assert.equal(capped.length, 10);
  assert.equal(capped[9].threadId, 't-49');
});

test('popNavEntry steps back cleanly and never empties the stack', () => {
  const stack: NavEntry[] = [
    ROOT_NAV_ENTRY,
    { view: 'projects-hub', threadId: null, projectId: null },
    { view: 'project', threadId: null, projectId: 'p1' },
  ];

  const firstPop = popNavEntry(stack);
  assert.equal(firstPop.didPop, true);
  assert.equal(firstPop.entry.view, 'projects-hub');
  assert.equal(firstPop.stack.length, 2);

  const secondPop = popNavEntry(firstPop.stack);
  assert.equal(secondPop.didPop, true);
  assert.equal(secondPop.entry.view, 'chat');
  assert.equal(secondPop.stack.length, 1);

  const rootPop = popNavEntry(secondPop.stack);
  assert.equal(rootPop.didPop, false);
  assert.equal(rootPop.entry.view, 'chat');
  assert.equal(rootPop.stack.length, 1);
});

test('replaceTopNavEntry updates top entry and collapses duplicate with previous', () => {
  const s1: NavEntry[] = [
    ROOT_NAV_ENTRY,
    { view: 'skills', threadId: null, projectId: null },
  ];
  const replaced = replaceTopNavEntry(s1, {
    view: 'agents',
    threadId: null,
    projectId: null,
  });
  assert.equal(replaced.length, 2);
  assert.equal(replaced[1].view, 'agents');

  const collapsed = replaceTopNavEntry(replaced, ROOT_NAV_ENTRY);
  assert.equal(collapsed.length, 1);
  assert.equal(collapsed[0].view, 'chat');
});

test('pruneDeletedNavEntries removes dead references and collapses adjacent duplicates', () => {
  const stack: NavEntry[] = [
    ROOT_NAV_ENTRY,
    { view: 'chat', threadId: 't1', projectId: null },
    { view: 'skills', threadId: null, projectId: null },
    { view: 'chat', threadId: 't1', projectId: null },
  ];

  const pruned = pruneDeletedNavEntries(stack, { deletedThreadId: 't1' });
  assert.equal(pruned.length, 2);
  assert.equal(pruned[0].view, 'chat');
  assert.equal(pruned[1].view, 'skills');

  const onlyDeleted = pruneDeletedNavEntries(
    [{ view: 'project', threadId: null, projectId: 'p1' }],
    { deletedProjectId: 'p1' }
  );
  assert.deepEqual(onlyDeleted, [ROOT_NAV_ENTRY]);
});

test('getFallbackBackEntry and getBackTargetLabel produce human-readable app labels', () => {
  assert.equal(getBackTargetLabel([ROOT_NAV_ENTRY], { threads: SAMPLE_THREADS, projects: SAMPLE_PROJECTS }), null);

  assert.equal(
    getFallbackBackEntry({ view: 'skills', threadId: null, projectId: null })?.view,
    'context-hub'
  );
  assert.equal(
    getFallbackBackEntry({ view: 'apps', threadId: null, projectId: null })?.view,
    'more-hub'
  );
  assert.equal(
    getFallbackBackEntry({ view: 'project', threadId: null, projectId: 'p1' })?.view,
    'projects-hub'
  );
  assert.equal(
    getFallbackBackEntry({ view: 'chat', threadId: null, projectId: null }),
    null
  );

  const stack: NavEntry[] = [
    ROOT_NAV_ENTRY,
    { view: 'project', threadId: null, projectId: 'p1' },
    { view: 'chat', threadId: 't2', projectId: null },
  ];
  assert.equal(getBackTargetLabel(stack, { threads: SAMPLE_THREADS, projects: SAMPLE_PROJECTS }), 'Launch Hub');
  const longLabel = getNavEntryLabel(stack[2], { threads: SAMPLE_THREADS, projects: SAMPLE_PROJECTS });
  assert.ok(longLabel.endsWith('…'));
  assert.ok(longLabel.length <= 16);
});
