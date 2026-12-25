import Autolinker from 'autolinker';
import createDOMPurify, { type DOMPurify } from 'dompurify';

import { stripBidiControls } from './stripBidiControls';

export const LINKIFY_LENGTH_LIMIT = 20_000;

const LINK_HREF = /^(https?|mailto|tel):/i;

let purifier: DOMPurify | undefined;

const getPurifier = (): DOMPurify => {
	if (purifier) return purifier;

	purifier = createDOMPurify(window);
	purifier.addHook('afterSanitizeAttributes', (node) => {
		if (node.nodeName !== 'A') return;
		node.setAttribute('target', '_blank');
		node.setAttribute('rel', 'noopener noreferrer');
	});

	return purifier;
};

const escapeHtml = (value: string): string =>
	value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const linkifyMessageText = (text: string, className: string): string => {
	const visibleText = stripBidiControls(text);

	if (visibleText.length > LINKIFY_LENGTH_LIMIT) return escapeHtml(visibleText);

	const html = Autolinker.link(visibleText, {
		newWindow: true,
		sanitizeHtml: true,
		decodePercentEncoding: false,
		className,
		replaceFn: (match) => LINK_HREF.test(match.getAnchorHref()),
	});

	return getPurifier().sanitize(html, {
		ALLOWED_TAGS: [
			'a',
		],
		ALLOWED_ATTR: [
			'href',
			'target',
			'rel',
			'class',
		],
		ALLOW_DATA_ATTR: false,
		ALLOW_ARIA_ATTR: false,
		ALLOWED_URI_REGEXP: LINK_HREF,
	});
};
