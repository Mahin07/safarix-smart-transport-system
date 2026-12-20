import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as models from '../models/index.js';
import { cleanIndexOptions, planModelIndexes, runIndexPlan } from './indexPlan.js';
import { parseArgs, redactConnectionStrings } from '../scripts/createMissingIndexes.js';

const checks = [];
const check = async (name, callback) => {
  await callback();
  checks.push(name);
  console.log(`PASS ${name}`);
};

// A stand-in for a Mongoose model whose collection only records calls.
const fakeModel = ({ collectionName, declared, existing = [], failOn = null }) => {
  const calls = { indexes: 0, createIndex: [] };
  return {
    calls,
    schema: { indexes: () => declared },
    collection: {
      collectionName,
      indexes: async () => { calls.indexes += 1; return existing; },
      createIndex: async (key, options) => {
        calls.createIndex.push({ key, options });
        if (failOn && JSON.stringify(key) === JSON.stringify(failOn)) {
          const error = new Error('E11000 duplicate key error collection: x');
          error.code = 11000;
          throw error;
        }
        return Object.keys(key).join('_');
      },
    },
  };
};

await check('background flag is dropped and real options are kept', () => {
  assert.deepEqual(cleanIndexOptions({ unique: true, background: true }), { unique: true });
  assert.deepEqual(
    cleanIndexOptions({ expireAfterSeconds: 0, background: true, partialFilterExpression: { a: { $type: 'string' } } }),
    { partialFilterExpression: { a: { $type: 'string' } }, expireAfterSeconds: 0 },
  );
});

await check('planning marks present, missing and conflicting indexes', () => {
  const plan = planModelIndexes({
    modelName: 'BookingSeat',
    collectionName: 'booking_seats',
    declared: [
      [{ bookingId: 1 }, { background: true }],
      [{ scheduleId: 1, seatNumber: 1 }, { unique: true, background: true }],
      [{ holdExpiresAt: 1 }, { expireAfterSeconds: 0, background: true }],
    ],
    existing: [
      { v: 2, key: { _id: 1 }, name: '_id_' },
      { v: 2, key: { bookingId: 1 }, name: 'bookingId_1', background: true },
      { v: 2, key: { holdExpiresAt: 1 }, name: 'holdExpiresAt_1', expireAfterSeconds: 3600 },
    ],
  });
  assert.deepEqual(plan.map((item) => item.action), ['present', 'create', 'conflict']);
});

await check('compound key order matters (seatNumber+scheduleId is a different index)', () => {
  const plan = planModelIndexes({
    modelName: 'BookingSeat',
    collectionName: 'booking_seats',
    declared: [[{ scheduleId: 1, seatNumber: 1 }, { unique: true }]],
    existing: [{ key: { seatNumber: 1, scheduleId: 1 }, name: 'other', unique: true }],
  });
  assert.equal(plan[0].action, 'create');
});

await check('a non-unique existing index is a conflict, never silently "fixed"', () => {
  const plan = planModelIndexes({
    modelName: 'User',
    collectionName: 'users',
    declared: [[{ email: 1 }, { unique: true }]],
    existing: [{ key: { email: 1 }, name: 'email_1' }],
  });
  assert.equal(plan[0].action, 'conflict');
});

await check('dry run reads index lists only and creates nothing', async () => {
  const users = fakeModel({
    collectionName: 'users',
    declared: [[{ email: 1 }, { unique: true, background: true }], [{ mobile: 1 }, { unique: true }]],
    existing: [{ key: { email: 1 }, name: 'email_1', unique: true }],
  });
  const lines = [];
  const summary = await runIndexPlan({ models: { User: users }, listCollectionNames: async () => ['users'], log: (line) => lines.push(line) });
  assert.deepEqual({ present: summary.present, missing: summary.missing, created: summary.created }, { present: 1, missing: 1, created: 0 });
  assert.equal(users.calls.createIndex.length, 0);
  assert.equal(users.calls.indexes, 1);
  assert.ok(lines.some((line) => line.startsWith('[missing] users { mobile:1 } (unique)')));
});

await check('collections that do not exist yet are not queried, and their indexes are missing', async () => {
  const seats = fakeModel({ collectionName: 'booking_seats', declared: [[{ bookingId: 1 }, {}]] });
  const summary = await runIndexPlan({ models: { BookingSeat: seats }, listCollectionNames: async () => [], log: () => {} });
  assert.equal(seats.calls.indexes, 0);
  assert.equal(summary.missing, 1);
});

await check('apply creates only missing indexes, keeps going after a failure and reports it', async () => {
  const seats = fakeModel({
    collectionName: 'booking_seats',
    declared: [
      [{ bookingId: 1 }, { background: true }],
      [{ scheduleId: 1, seatNumber: 1 }, { unique: true, background: true }],
      [{ scheduleId: 1 }, { background: true }],
    ],
    existing: [{ key: { bookingId: 1 }, name: 'bookingId_1' }],
    failOn: { scheduleId: 1, seatNumber: 1 },
  });
  const lines = [];
  const summary = await runIndexPlan({ models: { BookingSeat: seats }, listCollectionNames: async () => ['booking_seats'], apply: true, log: (line) => lines.push(line) });
  assert.deepEqual(seats.calls.createIndex.map((call) => call.key), [{ scheduleId: 1, seatNumber: 1 }, { scheduleId: 1 }]);
  assert.deepEqual(seats.calls.createIndex[0].options, { unique: true });
  assert.equal(summary.created, 1);
  assert.equal(summary.failed.length, 1);
  assert.match(summary.failed[0].reason, /nothing was deleted/);
});

await check('apply leaves conflicting indexes alone', async () => {
  const users = fakeModel({
    collectionName: 'users',
    declared: [[{ email: 1 }, { unique: true }]],
    existing: [{ key: { email: 1 }, name: 'email_1' }],
  });
  const summary = await runIndexPlan({ models: { User: users }, listCollectionNames: async () => ['users'], apply: true, log: () => {} });
  assert.equal(users.calls.createIndex.length, 0);
  assert.equal(summary.conflicts, 1);
});

await check('every real model plans without errors, including the seat-uniqueness rule', async () => {
  const lines = [];
  const summary = await runIndexPlan({ models, listCollectionNames: async () => [], log: (line) => lines.push(line) });
  const declaredTotal = Object.values(models)
    .filter((model) => model?.schema && model?.collection)
    .reduce((total, model) => total + model.schema.indexes().length, 0);
  assert.ok(declaredTotal > 0);
  assert.equal(summary.missing, declaredTotal, 'on an empty database every declared index is missing');
  assert.equal(summary.present + summary.conflicts, 0);
  assert.ok(lines.includes('[missing] booking_seats { scheduleId:1, seatNumber:1 } (unique)'));
  assert.ok(lines.includes('[missing] users { email:1 } (unique)'));
  assert.ok(lines.includes('[missing] users { mobile:1 } (unique)'));
});

await check('command line accepts only --apply', () => {
  assert.deepEqual(parseArgs([]), { apply: false });
  assert.deepEqual(parseArgs(['--apply']), { apply: true });
  assert.throws(() => parseArgs(['--drop']), /Unknown option/);
});

await check('connection strings are hidden in error output', () => {
  const text = redactConnectionStrings('failed for mongodb+srv://user:secret@cluster.example.invalid/db?x=1 here');
  assert.equal(text.includes('secret'), false);
  assert.match(text, /\[connection string hidden\]/);
});

await check('index code contains no drop, sync or document-changing calls', async () => {
  const sources = await Promise.all([
    readFile(new URL('./indexPlan.js', import.meta.url), 'utf8'),
    readFile(new URL('../scripts/createMissingIndexes.js', import.meta.url), 'utf8'),
  ]);
  const code = sources.map((source) => source.replace(/^\s*\/\/.*$/gm, '')).join('\n');
  for (const forbidden of ['dropIndex', 'syncIndexes', 'dropCollection', '.drop(', 'deleteMany', 'deleteOne', 'updateMany', 'updateOne', 'insertOne', 'insertMany', 'remove(']) {
    assert.equal(code.includes(forbidden), false, `found ${forbidden}`);
  }
});

console.log(`${checks.length}/${checks.length} index plan checks passed`);
