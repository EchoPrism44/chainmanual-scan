import { writeReport } from '../src/report.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { typeCheck } from '../src/check.mjs';
import { fromMarkdown } from '../src/collect.mjs';

test('SDK failures vs missing host types and tutorial fragments', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scanner-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const sdk = path.join(dir, 'node_modules', 'sample-sdk');
  fs.mkdirSync(sdk, { recursive: true });
  fs.writeFileSync(path.join(sdk, 'package.json'), JSON.stringify({ types: './index.d.ts' }));
  fs.writeFileSync(path.join(sdk, 'index.d.ts'), [
    'export function connect(provider: unknown): void;',
    'export function init(options: { key: string }): void;',
    'export const client: { send(): void };',
  ].join('\n'));
  const cases = [
    ['pass', 'client.send()'],
    ['pass', 'init({key:"abc"})'],
    ['review', 'connect(window.ethereum)'],
    ['review', 'connect(window.solana)'],
    ['review', 'connect(window.keplr)'],
    ['review', 'connect(import.meta.env.VITE_URL)'],
    ['review', 'connect(window?.ethereum)'],
    ['review', 'connect(window.myWallet)'],
    ['broken', 'client.removed()'],
    ['broken', 'client.ethereum()'],
    ['broken', 'client.env'],
    ['broken', 'client.send(42)'],
    ['broken', 'init({key:42})'],
    ['broken', 'init({})'],
    ['broken', 'init({key:"abc", removed:true})'],
    ['broken', 'connect(window.ethereum); client.removed()'],
    ['broken', 'import { gone } from "sample-sdk"'],
    ['broken', 'const window = client; window.ethereum()'],
    ['review', 'client.old()', 'migration.md'],
    ['incomplete', 'connect(earlierVariable)'],
  ];
  const snippets = cases.flatMap(([, body, file = 'guide.md']) =>
    fromMarkdown(['```ts', 'import { connect, init, client } from "sample-sdk";', body, '```'].join('\n'), file).snippets);
  const results = typeCheck(dir, snippets);
  assert.equal(results.length, cases.length);
  const failures = results.flatMap(({status}, i) => status === cases[i][0] ? [] : [cases[i][1] + ' -> ' + status]);
  assert.deepEqual(failures, []);
  assert.equal(results[2].issues[0].kind, 'other');
  assert.match(results[2].issues[0].hint, /host/i);
});

test('NodeNext detects a CJS SDK consuming a separate ESM wallet type', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scanner-profiles-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  function fixture(name, files) {
    const folder = path.join(dir, 'node_modules', name);
    fs.mkdirSync(folder, { recursive: true });
    for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(folder, file), text);
  }
  const declaration = 'export declare class Wallet { private brand: number; }';
  fixture('wallet-lib', {
    'package.json': JSON.stringify({ exports: { import: './index.d.mts', require: './index.d.cts' } }),
    'index.d.mts': declaration, 'index.d.cts': declaration,
  });
  fixture('builder-lib', {
    'package.json': JSON.stringify({ types: './index.d.ts' }),
    'index.d.ts': 'import { Wallet } from "wallet-lib"; export function make(w: Wallet): void;',
  });
  const snippets = [
    'import { Wallet } from "wallet-lib"; make(new Wallet());',
    'import wallet = require("wallet-lib"); make(new wallet.Wallet());',
    'import { Wallet } from "wallet-lib"; make(new Wallet()); make();',
  ].map(body => ({file: 'orders.md', line: 1, lang: 'ts', code: 'import { make } from "builder-lib"; '+body}));
  const [esm, cjs, mixed] = typeCheck(dir, snippets);
  assert.equal(esm.status, 'review');
  assert.equal(esm.issues[0].profile, 'NodeNext');
  assert.equal(esm.issues[0].code, 2345);
  assert.equal(cjs.status, 'review');
  assert.ok(cjs.issues.every(issue => issue.profile === 'Bundler'));
  assert.equal(mixed.status, 'broken');
  writeReport(dir, {source: 'orders.md', results: [esm, cjs, mixed], versions: {}, failedInstalls: [], skipped: 0});
  assert.match(fs.readFileSync(path.join(dir, 'report.md'), 'utf8'), /NodeNext only/);
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8'));
  assert.equal(report.results[0].issues[0].profile, 'NodeNext');
  assert.equal(mixed.issues.filter(issue => issue.code === 2554).length, 1);
});
