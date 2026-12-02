import esbuild from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('recovered-src/src/styles', { recursive: true });
mkdirSync('recovered-src/src/pages/Content', { recursive: true });

copyFileSync('content.styles.css', 'recovered-src/src/styles/compiled.css');
copyFileSync('content.styles.css', 'recovered-src/src/pages/Content/content.styles.css');

const entries = [
  ['background.bundle.js', 'recovered-src/src/pages/Background/index.js'],
  ['contentScript.bundle.js', 'recovered-src/src/pages/Content/index.js'],
  ['options.bundle.js', 'recovered-src/src/pages/Options/index.tsx'],
  ['panel.bundle.js', 'recovered-src/src/pages/Panel/index.tsx'],
  ['sidepanel.bundle.js', 'recovered-src/src/pages/SidePanel/index.tsx'],
  ['devtools.bundle.js', 'recovered-src/src/pages/Devtools/index.js'],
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
