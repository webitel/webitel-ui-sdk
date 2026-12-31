// [Claude] the --wt-ui-chats-* variables, defaulting to the Workspace tokens
import './css/defaults.css';

export type { UiChatsConfig, UiChatsI18n } from '../config/config';
// [Claude] the root entry's setConfig without its v1 stylesheet (css/main.css)
export { setConfig } from '../config/config';
export * from './types';
export { default as ChatComposer } from './ui/chat-composer/chat-composer.vue';
export { default as ChatHistory } from './ui/chat-history/chat-history.vue';
export { default as ChatThread } from './ui/chat-thread/chat-thread.vue';
