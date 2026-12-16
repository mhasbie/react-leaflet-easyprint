import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import esbuild from 'rollup-plugin-esbuild';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

const input = 'src/index.js';
const external = [
	'react',
	'react-dom',
	'react/jsx-runtime',
	'leaflet',
	'react-leaflet',
];

const banner = `/*! ${pkg.name} v${pkg.version} | ${pkg.license} */`;

// leaflet-easyprint ships only a UMD bundle (dist/bundle.js, inlining
// dom-to-image and file-saver), so it is converted and bundled here rather
// than externalized like the peer React/Leaflet packages.
const esbuildPlugin = esbuild({
	include: /\.[jt]sx?$/,
	exclude: /node_modules/,
	sourceMap: true,
	minify: false,
	jsx: 'transform',
	jsxFactory: 'React.createElement',
	jsxFragment: 'React.Fragment',
	target: 'es2018',
});

export default {
	input,
	external,
	plugins: [nodeResolve(), commonjs(), esbuildPlugin],
	output: [
		{
			file: 'dist/index.js',
			format: 'es',
			sourcemap: true,
			banner,
		},
		{
			file: 'dist/index.cjs',
			format: 'cjs',
			sourcemap: true,
			banner,
			exports: 'default',
		},
	],
};
