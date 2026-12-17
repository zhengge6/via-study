'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { join } = require('node:path');
const data = readFileSync(join(__dirname, 'course-data.js'), 'utf8');
const context = { window: {} };
runInNewContext(data, context, { timeout: 500, filename: 'course-data.js' });
const courses = context.window.STUDY_COURSES;
const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const ids = (a) => {
  const set = new Set(a.map((x) => x.id));
  assert.equal(set.size, a.length, 'duplicate canonical ID');
  for (const i of set) assert.match(i, slug);
  return set;
};
test('three independently reusable study modes share one schema', () => {
  assert.equal(courses.length, 3);
  assert.equal(new Set(courses.map((c) => c.mode)).size, 3);
  ids(courses);
  assert.doesNotMatch(data, /https?:\/\/|libfile_|[A-Za-z]:\\ALIDOWNLOAD/i);
  for (const course of courses) {
    assert.deepEqual([...course.modules], ['map', 'terms', 'bank', 'quick', 'progress']);
    const chapterIds = ids(course.chapters);
    const sourceIds = ids(course.sources);
    const topicIds = ids(course.concepts);
    ids(course.questions);
    assert.equal(course.concepts.length, 2);
    assert.equal(course.questions.length, 4);
    for (const s of course.sources) assert.equal(s.kind, 'self-authored');
    for (const concept of course.concepts) {
      assert(chapterIds.has(concept.chapter));
      assert.equal(concept.examFocus, false);
      assert(concept.terms.length > 0);
      assert(concept.sourceIds.length && concept.sourceIds.every((id) => sourceIds.has(id)));
      assert(concept.related.every((id) => topicIds.has(id) && id !== concept.id));
      assert(course.questions.some((q) => q.conceptIds.includes(concept.id)));
      for (const target of concept.related) {
        assert(course.concepts.find((x) => x.id === target).related.includes(concept.id));
      }
    }
    for (const q of course.questions) {
      assert(sourceIds.has(q.sourceId));
      assert(q.conceptIds.length && q.conceptIds.every((id) => topicIds.has(id)));
      assert(q.solution.length >= 2);
      if (q.type === 'single') {
        assert(q.options.length >= 3);
        assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
      } else if (q.type === 'boolean') {
        assert.equal(typeof q.answer, 'boolean');
      } else {
        assert.equal(q.type, 'written');
        assert(q.answer.trim());
      }
    }
  }
});
test('SVG graph references, table dimensions, and timeline labels are valid', () => {
  const visualKinds = new Set();
  for (const course of courses) for (const topic of course.concepts) {
    const v = topic.visual;
    visualKinds.add(v.kind);
    assert(v.title && v.caption);
    if (v.kind === 'svg') {
      const nodeIds = ids(v.nodes);
      assert(v.edges.length);
      assert(v.edges.every((e) => nodeIds.has(e.from) && nodeIds.has(e.to)));
    } else if (v.kind === 'table') {
      assert(v.columns.length >= 2 && v.rows.length >= 2);
      assert(v.rows.every((row) => row.length === v.columns.length));
    } else {
      assert.equal(v.kind, 'timeline');
      assert(v.items.length >= 2 && v.items.every((e) => e.date && e.title && e.detail));
    }
  }
  assert.deepEqual([...visualKinds].sort(), ['svg', 'table', 'timeline']);
});
test('numeric reference results match independent computations', () => {
  const questions = courses.flatMap((c) => c.questions);
  const byId = (id) => questions.find((q) => q.id === id);
  const step = byId('control-step-value');
  assert.equal(step.options[step.answer], (3 * 2 * (1 - Math.exp(-1))).toFixed(2) + ' V');
  assert(byId('control-feedback-error').answer.endsWith(String(1 / (1 + 4)) + '。'));
  assert(byId('finance-npv-calc').answer.includes((-100 + 60 / 1.1 + 60 / (1.1 ** 2)).toFixed(2) + '万元'));
  const volume = byId('finance-break-even');
  assert.equal(volume.options[volume.answer], (20000 / (50 - 30)) + '件');
});
