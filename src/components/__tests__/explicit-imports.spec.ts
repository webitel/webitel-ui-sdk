import { globSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { babelParse, parse } from 'vue/compiler-sfc';

// [Claude] Every component in src/components imports the components and directives its template uses, instead of relying on the full install's global registration (src/install.ts). Apps that install ui-sdk through `@webitel/ui-sdk/lean` register nothing globally, so a missing import renders an unknown element there, with only a dev-mode warning. These checks keep it that way.

const COMPONENTS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');

// [Claude] Vue's own components and directives, which never need an import.
const BUILT_IN_COMPONENTS = new Set([
	'component',
	'keep-alive',
	'slot',
	'suspense',
	'teleport',
	'transition',
	'transition-group',
	// [Claude] vue-router's components: the app's router registers them (app.use(router)), not ui-sdk's install, so they are there with the lean install too.
	'router-link',
	'router-view',
]);
const BUILT_IN_DIRECTIVES = new Set([
	'bind',
	'cloak',
	'else',
	'else-if',
	'for',
	'html',
	'if',
	'is',
	'memo',
	'model',
	'on',
	'once',
	'pre',
	'show',
	'slot',
	'text',
]);
// [Claude] vidstack's web components (`<media-player>`, …), compiled as custom elements in vite.config.ts.
const CUSTOM_ELEMENT_PREFIX = 'media-';

// [Claude] The template AST node types used here (@vue/compiler-core's NodeTypes and ElementTypes).
const ELEMENT = 1;
const DIRECTIVE = 7;
const COMPONENT_TAG = 1;

type TemplateNode = {
	type: number;
	tag?: string;
	tagType?: number;
	props?: {
		type: number;
		name: string;
	}[];
	children?: TemplateNode[];
	branches?: TemplateNode[];
};

const toPascalCase = (name: string): string =>
	name
		.split('-')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join('');

const toCamelCase = (name: string): string =>
	name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());

/** Names a template can reach: imports, top-level declarations, and `components` / `directives` options. */
const readScriptNames = (
	blocks: {
		content: string;
		lang?: string;
	}[],
) => {
	const bindings = new Set<string>();
	const registered = new Set<string>();
	for (const block of blocks) {
		const ast = babelParse(block.content, {
			sourceType: 'module',
			plugins:
				block.lang === 'ts'
					? [
							'typescript',
						]
					: [],
		});
		for (const node of ast.program.body) {
			if (node.type === 'ImportDeclaration') {
				for (const specifier of node.specifiers) {
					bindings.add(specifier.local.name);
				}
			}
			if (node.type === 'VariableDeclaration') {
				for (const declaration of node.declarations) {
					if (declaration.id.type === 'Identifier') {
						bindings.add(declaration.id.name);
					}
				}
			}
		}
		for (const option of block.content.matchAll(
			/\b(?:components|directives)\s*:\s*\{([^}]*)\}/g,
		)) {
			for (const entry of option[1].split(',')) {
				const name = entry.split(':')[0].trim();
				if (name) registered.add(name);
			}
		}
	}
	return {
		bindings,
		registered,
	};
};

const collectTemplateUsage = (root: TemplateNode) => {
	const components = new Set<string>();
	const directives = new Set<string>();
	const walk = (node: TemplateNode) => {
		if (node.type === ELEMENT) {
			if (node.tagType === COMPONENT_TAG && node.tag) components.add(node.tag);
			for (const prop of node.props ?? []) {
				if (prop.type === DIRECTIVE) directives.add(prop.name);
			}
		}
		node.children?.forEach(walk);
		node.branches?.forEach(walk);
	};
	walk(root);
	return {
		components,
		directives,
	};
};

const vueFiles = globSync('**/*.vue', {
	cwd: COMPONENTS_DIR,
	exclude: (path) => path.includes('__tests__'),
});

const scriptFiles = globSync('**/*.{js,ts,vue}', {
	cwd: COMPONENTS_DIR,
	exclude: (path) => path.includes('__tests__'),
});

describe('src/components imports what it renders', () => {
	it('finds the component files', () => {
		expect(vueFiles.length).toBeGreaterThan(50);
	});

	it('imports every component and directive its template uses', () => {
		const problems: string[] = [];

		for (const file of vueFiles) {
			const { descriptor } = parse(
				readFileSync(join(COMPONENTS_DIR, file), 'utf8'),
				{
					filename: file,
				},
			);
			const template = descriptor.template?.ast as TemplateNode | undefined;
			if (!template) continue;

			const used = collectTemplateUsage(template);
			const { bindings, registered } = readScriptNames(
				[
					descriptor.script,
					descriptor.scriptSetup,
				].filter((block) => block !== null),
			);
			// [Claude] A component may render itself (wt-tree-line, wt-tree-table-row): Vue resolves its own name from the file name.
			const ownName = toPascalCase(basename(file, '.vue'));

			const missingComponents = [
				...used.components,
			].filter((tag) => {
				if (BUILT_IN_COMPONENTS.has(tag)) return false;
				if (tag.startsWith(CUSTOM_ELEMENT_PREFIX)) return false;
				const name = toPascalCase(tag);
				if (name === ownName) return false;
				return ![
					tag,
					name,
				].some(
					(candidate) => bindings.has(candidate) || registered.has(candidate),
				);
			});

			const missingDirectives = [
				...used.directives,
			].filter((name) => {
				if (BUILT_IN_DIRECTIVES.has(name)) return false;
				const camel = toCamelCase(name);
				const binding = `v${camel.charAt(0).toUpperCase()}${camel.slice(1)}`;
				return !(
					bindings.has(binding) ||
					registered.has(camel) ||
					registered.has(name)
				);
			});

			if (missingComponents.length || missingDirectives.length) {
				problems.push(
					`${relative(COMPONENTS_DIR, join(COMPONENTS_DIR, file))}: ${[
						...missingComponents.map((tag) => `<${tag}>`),
						...missingDirectives.map((name) => `v-${name}`),
					].join(', ')}`,
				);
			}
		}

		expect(
			problems,
			'Import these in the component (or list them in its `components` / `directives` option); apps using the lean install have no global registrations',
		).toEqual([]);
	});

	// [Claude] `@webitel/ui-sdk/components` is the barrel (index.js) that loads every component. Importing it from inside a component puts the whole library into the bundle of any app that renders that component.
	it('does not import the components barrel', () => {
		const offenders = scriptFiles.filter((file) =>
			/from\s+['"]@webitel\/ui-sdk\/components['"]/.test(
				readFileSync(join(COMPONENTS_DIR, file), 'utf8'),
			),
		);

		expect(
			offenders,
			'Import each component from its own file, e.g. ../wt-button/wt-button.vue',
		).toEqual([]);
	});
});
