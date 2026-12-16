import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

await build({
	entryPoints: [path.join(root, 'docs/App.jsx')],
	bundle: true,
	outfile: path.join(root, 'docs/demo.bundle.js'),
	format: 'iife',
	platform: 'browser',
	target: 'es2018',
	jsx: 'automatic',
	loader: { '.js': 'jsx', '.jsx': 'jsx' },
	sourcemap: false,
	define: {
		'process.env.NODE_ENV': '"production"',
	},
	logLevel: 'info',
});

console.log('Demo bundle built to docs/demo.bundle.js');
