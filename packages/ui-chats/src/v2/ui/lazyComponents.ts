import { defineAsyncComponent } from 'vue';

/**
 * [Claude] The ui-sdk components v2 loads on demand, as ui-sdk's own barrel
 * does: the players pull vidstack, the emoji picker emoji-picker-element.
 * Imported by path, so a consumer that does not install the whole ui-sdk
 * gets only these files, and only when they render.
 *
 * TODO: ui-sdk's barrels are not tree-shaken (no `sideEffects` in its
 * package.json, and `@webitel/ui-sdk/components` exports every component in
 * one default object). Once they are, import from the barrel again, which
 * already wraps these in `defineAsyncComponent`, and delete this file and the
 * `noRestrictedImports` rule in packages/ui-chats/biome.jsonc.
 */
export const WtChatEmoji = defineAsyncComponent(
	() =>
		import(
			'@webitel/ui-sdk/components/on-demand/wt-chat-emoji/wt-chat-emoji.vue'
		),
);
export const WtContextMenu = defineAsyncComponent(
	() =>
		import('@webitel/ui-sdk/components/wt-context-menu/wt-context-menu.vue'),
);
export const WtGalleria = defineAsyncComponent(
	() => import('@webitel/ui-sdk/components/wt-galleria/wt-galleria.vue'),
);
export const WtPlayer = defineAsyncComponent(
	() => import('@webitel/ui-sdk/components/wt-player/wt-player.vue'),
);
export const WtVidstackPlayer = defineAsyncComponent(
	() =>
		import(
			'@webitel/ui-sdk/components/wt-vidstack-player/wt-vidstack-player.vue'
		),
);
