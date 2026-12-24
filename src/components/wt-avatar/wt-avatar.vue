<template>
  <PAvatar
    :class="[`p-avatar-${props.size}`]"
    :shape="props.shape"
    :style="{ background: `var(${avatarLettersBackground})`, color: `var(${avatarLettersColor})` }"
    class="wt-avatar"
  >
    <template #default>
      <wt-badge :hidden="!badge" :color="badgeColor" size="sm">
        <span v-if="isLetterAvatar && !bot" class="wt-avatar__letters-text">
          {{ avatarLetters }}
        </span>

        <div
          v-if="bot"
          class="wt-avatar__bot"
        >
          <wt-icon
            icon="bot"
            :style="{ fill: 'var(--p-avatar-bot-color)' }"
          />
        </div>

        <img v-if="!isLetterAvatar && !bot" :src="imgSrc" alt="avatar" class="wt-avatar__img" />

        <template #badge-content>
          <img v-if="statusIconPic" :alt="props.status" :src="statusIconPic" class="wt-avatar__badge-icon" />
        </template>
      </wt-badge>
    </template>
  </PAvatar>
</template>

<script setup>
import PAvatar from 'primevue/avatar';
import { computed } from 'vue';
import defaultAvatar from '../../assets/components/atoms/wt-avatar/default-avatar.svg';
import AbstractUserStatus from '../../enums/AbstractUserStatus/AbstractUserStatus.enum.js';
import { BadgeColor } from '../../enums/BadgeColor/BadgeColor';
import BadgeDnd from '../wt-badge/assets/badge-dnd.svg';
import BadgeOnline from '../wt-badge/assets/badge-online.svg';
import BadgePause from '../wt-badge/assets/badge-pause.svg';
import WtBadge from '../wt-badge/wt-badge.vue';
import WtIcon from '../wt-icon/wt-icon.vue';

const props = defineProps({
	/**
	 * Avatar pic. IMPORTANT: if this pic is stored locally in project, pass to this prop only pic, imported and passed to data as property
	 * @type {String}
	 */
	src: {
		type: String,
	},
	/**
	 * Avatar size
	 * @type {String}
	 * @default 'md'
	 * @options ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl']
	 */
	size: {
		type: String,
		default: 'md',
		options: [
			'2xs',
			'xs',
			'sm',
			'md',
			'lg',
			'xl',
			'2xl',
			'3xl',
		],
	},
	/**
	 * Draw status badge
	 * @type {Boolean}
	 * @default false
	 */
	badge: {
		type: Boolean,
		default: false,
	},
	/**
	 * If passed, avatar is letter-based (if not passed src)
	 * @type {String}
	 */
	username: {
		type: String,
		description: 'If passed, avatar is letter-based (if not passed src)',
	},
	/**
	 * Color of the badge
	 * @type {String<AbstractUserStatus>}
	 * @default AbstractUserStatus.OFFLINE
	 */
	status: {
		type: String,
		options: AbstractUserStatus,
		default: AbstractUserStatus.OFFLINE,
	},
	/**
	 * Shape of the element.
	 * @type {String}
	 * @default 'circle'
	 * @options ['circle', 'square']
	 */
	shape: {
		type: String,
		default: 'circle',
		options: [
			'circle',
			'square',
		],
	},
	bot: {
		type: Boolean,
		default: false,
	},
});

const isLetterAvatar = computed(() => !props.src);

const avatarLetters = computed(() => {
	if (!props.username) return 'N/A';
	const abbreviation = props.username
		.trim()
		.replace(/\s+/g, ' ') //change several spaces to one
		.split(' ')
		.map((word) => word.at(0).toUpperCase())
		.join('');
	return abbreviation.length > 2
		? abbreviation.at(0).concat(abbreviation.at(-1))
		: abbreviation;
});

const avatarLettersColor = computed(() => {
	if (props.bot) return;
	if (!props.username) {
		return '--p-avatar-letters-na-color';
	}

	return '--wt-avatar-text-color';
});

const avatarLettersBackground = computed(() => {
	if (props.bot) return;
	if (!props.username) {
		return '--p-avatar-letters-na-background';
	}
	// en.concat(uk)
	const letterList = [
		{
			letters: 'AB'.concat('АБВ'),
			color: '--p-avatar-letters-p1-color',
		},
		{
			letters: 'CD'.concat('ГҐД'),
			color: '--p-avatar-letters-p2-color',
		},
		{
			letters: 'EF'.concat('ЕЄЖ'),
			color: '--p-avatar-letters-p3-color',
		},
		{
			letters: 'GH'.concat('ЗИІ'),
			color: '--p-avatar-letters-p4-color',
		},
		{
			letters: 'IJ'.concat('ЇЙК'),
			color: '--p-avatar-letters-p5-color',
		},
		{
			letters: 'KL'.concat('ЛМН'),
			color: '--p-avatar-letters-p6-color',
		},
		{
			letters: 'MN'.concat('ОПР'),
			color: '--p-avatar-letters-p7-color',
		},
		{
			letters: 'OP'.concat('СТУ'),
			color: '--p-avatar-letters-p8-color',
		},
		{
			letters: 'QR'.concat('ФХЦ'),
			color: '--p-avatar-letters-p9-color',
		},
		{
			letters: 'ST'.concat('ЧШЩ'),
			color: '--p-avatar-letters-p10-color',
		},
		{
			letters: 'UV'.concat('ЬЮЯ'),
			color: '--p-avatar-letters-p11-color',
		},
		{
			letters: 'WX'.concat(''),
			color: '--p-avatar-letters-p12-color',
		},
		{
			letters: 'YZ'.concat(''),
			color: '--p-avatar-letters-p13-color',
		},
	];
	const searchedLetter = letterList.find(({ letters }) =>
		letters.includes(
			avatarLetters.value
				.at(0)
				.trim()
				.replace(/\s+/g, ' ') //change several spaces to one
				.toUpperCase(),
		),
	);
	return searchedLetter?.color || '--p-avatar-letters-p1-color';
});

const imgSrc = computed(() => props.src || defaultAvatar);

// [Claude] status values match BadgeColor values; active shows as online, unknown statuses fall back to offline
const badgeColor = computed(() => {
	if (props.status === AbstractUserStatus.ACTIVE) return BadgeColor.ONLINE;
	return Object.values(BadgeColor).includes(props.status)
		? props.status
		: BadgeColor.OFFLINE;
});

const statusIconPic = computed(() => {
	switch (props.status) {
		case AbstractUserStatus.DND:
			return BadgeDnd;
		case AbstractUserStatus.ONLINE:
			return BadgeOnline;
		case AbstractUserStatus.PAUSE:
			return BadgePause;
		default:
			return null;
	}
});
</script>

<style scoped>
.wt-avatar {
	position: relative;
	user-select: none;
}

.wt-avatar__img {
	border-radius: 50%;
	width: 100%;
	height: 100%;
}

.wt-avatar__bot {
  display: flex;
  justify-content: center;
  align-items: center;
  aspect-ratio: 1;
  border-radius: 50%;
  background-color: var(--p-avatar-bot-background);
}

.wt-avatar__letters-text {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
}

.wt-avatar__badge-icon {
  width: 100%;
  height: 100%;
}

.wt-avatar :deep(.wt-badge-wrapper) {
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
}
</style>
