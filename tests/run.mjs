// Bundles the TypeScript tests with esbuild (already a dependency) and runs them with node:test.
import esbuild from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'sideline-tests-'));
const outfile = join(dir, 'logic.test.mjs');
let status = 1;
try {
  await esbuild.build({ entryPoints: ['tests/logic.test.ts'], outfile, bundle: true, platform: 'node', format: 'esm' });
  status = spawnSync(process.execPath, ['--test', outfile], { stdio: 'inherit' }).status ?? 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(status);
