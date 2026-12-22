import Tooltip from 'primevue/tooltip';
import type { Directive, DirectiveBinding } from 'vue';

const forceEscape = (binding: DirectiveBinding) => {
	const { value } = binding ?? {};
	if (!value || typeof value !== 'object' || Array.isArray(value))
		return binding;
	return {
		...binding,
		value: {
			...value,
			escape: true,
		},
	};
};

const tooltip = Object.fromEntries(
	Object.entries(
		Tooltip as unknown as Record<string, (...args: unknown[]) => unknown>,
	)
		.filter(([name]) => name !== 'extend')
		.map(([name, hook]) => [
			name,
			(el: unknown, binding: DirectiveBinding, ...rest: unknown[]) =>
				hook.call(Tooltip, el, forceEscape(binding), ...rest),
		]),
) as Directive;

export default tooltip;
