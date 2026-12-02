import esbuild from 'esbuild';
import { copyFileSync } from 'node:fs';

const entries = [
  ['background.bundle.js', 'recovered-src/src/pages/Background/index.js'],
  ['options.bundle.js', 'recovered-src/src/pages/Options/index.tsx'],
  ['sidepanel.bundle.js', 'recovered-src/src/pages/SidePanel/index.tsx'],
];

await Promise.all(entries.map(([outfile, entry]) => esbuild.build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['chrome120'],
  sourcemap: true,
  minify: true,
  tsconfig: 'tsconfig.json',
  loader: {
    '.tsx': 'tsx',
    '.ts': 'ts',
    '.js': 'jsx',
  },
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  banner: {
    js: 'var $RefreshSig$ = function () { return function (type) { return type; }; }; var $RefreshReg$ = function () {};',
  },
})));

// The side panel stylesheet is authored by hand (no Tailwind build step).
copyFileSync('recovered-src/src/espn/espn.css', 'sidepanel.bundle.css');
copyFileSync('recovered-src/src/pages/Options/options.css', 'options.bundle.css');

console.log(`Built ${entries.length} extension bundles + side panel stylesheet.`);
