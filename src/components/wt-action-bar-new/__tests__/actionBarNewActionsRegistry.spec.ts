import { describe, expect, it, vi } from 'vitest';

import { IconAction } from '../../../enums';
import en from '../../../locale/en/en.js';
import {
	actionBarNewActionsOrder,
	getActionBarNewActionIcon,
	getActionBarNewActionKind,
	resolveActionBarNewActions,
} from '../actionBarNewActionsRegistry';

const allActions = Object.values(IconAction);

describe('actionBarNewActionsRegistry', () => {
	it('order contains every IconAction exactly once', () => {
		expect(
			[
				...actionBarNewActionsOrder,
			].sort(),
		).toEqual(
			[
				...allActions,
			].sort(),
		);
	});

	it('every IconAction has an icon', () => {
		allActions.forEach((action) => {
			expect(getActionBarNewActionIcon(action), action).toBeTruthy();
		});
	});

	it('every IconAction has an en hint', () => {
		const hints = en.webitelUI.iconAction.hints;
		allActions.forEach((action) => {
			expect(hints[action], action).toBeDefined();
		});
	});

	it('binds behaviour to the action id', () => {
		expect(getActionBarNewActionKind(IconAction.UPLOAD)).toBe('upload');
		expect(getActionBarNewActionKind(IconAction.COLUMNS)).toBe('columns');
		expect(getActionBarNewActionKind(IconAction.SORT)).toBe('sort');
		expect(getActionBarNewActionKind(IconAction.ADD)).toBe('click');
	});

	it('resolves actions in fixed order, not in config key order', () => {
		const onClick = vi.fn();
		const resolved = resolveActionBarNewActions({
			[IconAction.DELETE]: {
				onClick,
			},
			[IconAction.REFRESH]: {
				onClick,
			},
			[IconAction.ADD]: {
				onClick,
			},
		});
		expect(resolved.map(({ id }) => id)).toEqual([
			IconAction.ADD,
			IconAction.REFRESH,
			IconAction.DELETE,
		]);
	});

	it('takes icon and hint from registry by default', () => {
		const [action] = resolveActionBarNewActions({
			[IconAction.ADD]: {
				onClick: vi.fn(),
			},
		});
		expect(action.icon).toBe('plus');
		expect(action.hintKey).toBe('webitelUI.iconAction.hints.add');
		expect(action.label).toBeUndefined();
	});

	it('applies explicit icon and label overrides', () => {
		const [action] = resolveActionBarNewActions({
			[IconAction.ADD]: {
				onClick: vi.fn(),
				icon: 'add-contact',
				label: 'Add member',
			},
		});
		expect(action.icon).toBe('add-contact');
		expect(action.label).toBe('Add member');
	});

	it('picks sort icon and hint params from order', () => {
		const [action] = resolveActionBarNewActions({
			[IconAction.SORT]: {
				order: 'desc',
				onClick: vi.fn(),
			},
		});
		expect(action.icon).toBe('sort-desc');
		expect(action.hintParams).toEqual({
			order: 'desc',
		});
	});

	it('returns empty list for empty config', () => {
		expect(resolveActionBarNewActions()).toEqual([]);
	});
});
