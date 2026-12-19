/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { globbySync } from 'globby';
import { resolve } from 'path';
import AutoImport from 'unplugin-auto-import/vite';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

// https://vitejs.dev/config/
export default (/*{ mode }*/) => {
	return defineConfig({
		build: {
			lib: {
				// Could also be a dictionary or array of multiple entry points
				entry: resolve(__dirname, 'src/install.ts'),
				name: 'ui-sdk',
				// the proper extensions will be added
				fileName: 'ui-sdk',
			},
			rollupOptions: {
				// make sure to externalize deps that shouldn't be bundled
				// into your library
				external: [
					'vue',
					'primevue',
					/^primevue\//,
					'lodash-es',
					'zod',
					'clipboard-copy',
					// the rich text editor's chunk: resolved by the app, so the
					// library build does not carry TinyMCE
					'tinymce',
					/^tinymce\//,
					'@tinymce/tinymce-vue',
				],
				output: {
					// Provide global variables to use in the UMD build
					// for externalized deps
					globals: {
						vue: 'Vue',
						primevue: 'PrimeVue',
					},
				},
			},
		},
		server: {
			// host: true,  // uncomment me to enable localhost access by IP (including from other devices in the network)
		},
		css: {
			preprocessorOptions: {
				scss: {
					api: 'modern-compiler', // or "modern-compiler", "legacy",
				},
			},
		},
		resolve: {
			alias: {
				// vue: '@vue/compat',
			},
			/* packages/ui-datalist installs its own copy of the same pinia version.
			   Two instances mean two "active pinia" registries, so a store created
			   through one is invisible to components resolved through the other */
			dedupe: [
				'pinia',
			],
		},
		plugins: [
			tailwindcss(),
			vue({
				template: {
					compilerOptions: {
						compatConfig: {
							MODE: 2,
						},
						isCustomElement: (tag) => tag.startsWith('media-'),
					},
				},
			}),
			// viteStaticCopy({
			//   targets: [
			//     {
			//       src: 'src/assets/icons/sprite/',
			//       dest: 'img',
			//     },
			//   ],
			// }),
			// https://www.npmjs.com/package/vite-plugin-node-polyfills
			nodePolyfills({
				// are needed for csv-parse
				include: [
					'buffer',
					'stream',
				],
				globals: {
					Buffer: true, // can also be 'build', 'dev', or false
				},
			}),
			checker({
				typescript: false,
				vueTsc: false,
				// biome: true,
			}),

			AutoImport({
				include: [
					...globbySync('*.{ts,js,vue}'),
				],
				imports: {
					vue: [
						'ref',
						'reactive',
						'computed',
						'watch',
						'watchEffect',
						'onMounted',
						'onUnmounted',
					],
					'vue-i18n': [
						'useI18n',
					],
					'vue-router': [
						'useRouter',
						'useRoute',
					],
				},
			}),
		],
		test: {
			alias: {
				'@webitel/ui-sdk': resolve(__dirname, 'src'),
			},
			globals: true,
			environment: 'happy-dom',
			// Node 25+ ships its own localStorage, which hides the happy-dom one
			// and throws without --localstorage-file. Turn it off in test workers.
			execArgv: [
				'--no-experimental-webstorage',
			],
			setupFiles: [
				'./tests/config/config.js',
			],
			reporters:
				process.env.GITHUB_ACTIONS === 'true'
					? [
							'dot',
							'github-actions',
						]
					: [
							'dot',
						],
			coverage: {
				provider: 'v8',
				// reporter: [
				// 	// 'text',
				// 	// 'html',
				// 	'json-summary',
				// ],
				// reportsDirectory: './coverage',
				// without `include` Vitest only reports files imported by tests,
				// so untested files would be invisible instead of 0%.
				// Package tests run through this root config too (see packages/*/package.json).
				include: [
					'src/**/*.{js,ts,vue}',
					'packages/*/src/**/*.{js,ts,vue}',
				],
				exclude: [
					'**/node_modules/**',
					'**/dist/**',
					'**/types/**',
					'**/docs/**',
					'**/*.d.ts',
					'**/*.config.*',
					'**/*.{test,spec}.*',
					'**/__tests__/**',
					'**/tests/**',
					'**/{gen,gen-wire,locale}/**',
				],
			},
		},
	});
};
