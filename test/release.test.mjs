import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { registrySpec, typeCheck } from '../src/check.mjs';
import { parseArgs } from '../src/cli.mjs';

function scratch(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-check-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('direct packages and peers must use registry names and versions', () => {
  assert.equal(registrySpec('@scope/sdk', '^2'), '@scope/sdk@^2');
  assert.equal(registrySpec('sdk', 'next'), 'sdk@next');
  for (const name of ['../sdk', '--option', '@scope', 'sdk/path']) {
    assert.throws(() => registrySpec(name, 'latest'));
  }
  for (const pin of ['file:local', 'https://example.org', 'owner/repo', 'npm:alias', '']) {
    assert.throws(() => registrySpec('sdk', pin));
  }
  assert.equal(parseArgs(['docs', '--pin', 'sdk=>=1 <3']).pins.sdk, '>=1 <3');
});

test('checks both valid and stale imports against local declarations', t => {
  const dir = scratch(t);
  const sdk = path.join(dir, 'node_modules', 'fixture-sdk');
  fs.mkdirSync(sdk, { recursive: true });
  fs.writeFileSync(path.join(sdk, 'package.json'), '{"name":"fixture-sdk","types":"index.d.ts"}');
  fs.writeFileSync(path.join(sdk, 'index.d.ts'), 'export declare function connect(): void;');
  const examples = ['connect', 'removed'].map(name => ({
    lang: 'ts', file: 'guide.md', line: 1,
    code: "import { " + name + " } from 'fixture-sdk';"
  }));
  assert.deepEqual(typeCheck(dir, examples).map(r => r.status), ['pass', 'broken']);
});

test('empty scans write both reports and outputs, with optional failure', t => {
  const dir = scratch(t);
  const output = path.join(dir, 'outputs');
  const summary = path.join(dir, 'summary');
  const docs = path.join(dir, 'empty.md');
  fs.writeFileSync(docs, '# Introduction');
  for (const strict of [false, true]) {
    const result = spawnSync(process.execPath, ['src/action.mjs'], {
      encoding: 'utf8',
      env: { ...process.env, RUNNER_TEMP: dir, GITHUB_ACTIONS: 'true',
        GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summary,
        DC_PATH: docs, DC_REPORT_DIR: dir, DC_FAIL_ON_EMPTY: String(strict) }
    });
    assert.equal(result.status, strict ? 1 : 0, result.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'report.json'))).results, []);
    assert.ok(fs.existsSync(path.join(dir, 'report.md')));
    assert.match(fs.readFileSync(output, 'utf8'), /^checked=0$/m);
    assert.match(fs.readFileSync(summary, 'utf8'), /No checkable examples/);
  }
});

test('installed bin symlinks run the CLI even under a path with spaces', t => {
  const dir = scratch(t);
  const bin = path.join(dir, 'scan cli');
  fs.symlinkSync(path.resolve('src/cli.mjs'), bin);
  const result = spawnSync(process.execPath, [bin, '--help'], { encoding:'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout,/ChainManual Scan/);
});
