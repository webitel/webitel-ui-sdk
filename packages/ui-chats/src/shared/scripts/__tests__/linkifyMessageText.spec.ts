import Autolinker from 'autolinker';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import {
	LINKIFY_LENGTH_LIMIT,
	linkifyMessageText,
} from '../linkifyMessageText';

const baseNodeName = Object.getOwnPropertyDescriptor(
	Node.prototype,
	'nodeName',
)!;

beforeAll(() => {
	Object.defineProperty(Node.prototype, 'nodeName', {
		configurable: true,
		get(this: Node) {
			let proto = Object.getPrototypeOf(this);
			while (proto !== Node.prototype) {
				const own = Object.getOwnPropertyDescriptor(proto, 'nodeName');
				if (own?.get) return own.get.call(this);
				proto = Object.getPrototypeOf(proto);
			}
			return baseNodeName.get!.call(this);
		},
	});
});

afterAll(() => {
	Object.defineProperty(Node.prototype, 'nodeName', baseNodeName);
});

const render = (text: string) => {
	const host = document.createElement('div');
	host.innerHTML = linkifyMessageText(text, 'link');
	return host;
};

describe('linkifyMessageText', () => {
	it('links web addresses with a forced rel and target', () => {
		const link = render('see https://example.com/a').querySelector('a');

		expect(link?.getAttribute('href')).toBe('https://example.com/a');
		expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
		expect(link?.getAttribute('target')).toBe('_blank');
		expect(link?.getAttribute('class')).toContain('link');
	});

	it.each([
		[
			'www.example.com',
			'http://www.example.com',
		],
		[
			'user@example.com',
			'mailto:user@example.com',
		],
	])('links %s', (text, href) => {
		expect(render(text).querySelector('a')?.getAttribute('href')).toBe(href);
	});

	it.each([
		'smb://x',
		'file:///tmp/a',
		'ms-settings://privacy',
		'javascript:run()',
	])('leaves %s as plain text', (text) => {
		const host = render(text);

		expect(host.querySelector('a')).toBeNull();
		expect(host.textContent).toBe(text);
	});

	it('shows markup as text', () => {
		const text = '<img src=x onerror=run()> a < b';
		const host = render(text);

		expect(host.querySelector('img')).toBeNull();
		expect(host.textContent).toBe(text);
	});

	it.each([
		[
			'<img src="x" onerror="run()">',
			'img, [onerror]',
		],
		[
			'<a href="smb://x">a</a>',
			'[href]',
		],
		[
			'<a onclick="run()">a</a>',
			'[onclick]',
		],
	])('removes %s from the linker output', (markup, selector) => {
		vi.spyOn(Autolinker, 'link').mockReturnValueOnce(`text ${markup}`);

		expect(render('any').querySelector(selector)).toBeNull();
	});

	it('drops bidi control characters', () => {
		const host = render('\u202Ehttps://example.com/\u2066abc\u2069\u202C');

		expect(host.innerHTML).not.toMatch(/[\u202A-\u202E\u2066-\u2069]/);
		expect(host.querySelector('a')?.getAttribute('href')).toBe(
			'https://example.com/abc',
		);
	});

	it('keeps percent encoding visible in the link text', () => {
		const text = render('https://example.com/%D0%B0').textContent;

		expect(text).toContain('%D0%B0');
	});

	it('keeps line breaks and leading spaces', () => {
		const text = '  first\n\nsecond https://example.com';

		expect(render(text).textContent).toContain('  first\n\nsecond ');
	});

	it('does not linkify a text over the length limit', () => {
		const text = `<b> https://example.com ${'a'.repeat(LINKIFY_LENGTH_LIMIT)}`;
		const host = render(text);

		expect(host.querySelector('a, b')).toBeNull();
		expect(host.textContent).toBe(text);
	});
});
