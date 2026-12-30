import { onBeforeUnmount } from 'vue';

const SAFARI_VIDEO_FALLBACK_MS = 5000;

/**
 * iOS Safari ignores `preload="metadata"`, so a video preview may never report
 * in. Calls `onGiveUp` after a while if `isWaiting` still holds, so the preview
 * stops spinning; cleared on unmount.
 */
export const useSafariVideoFallback = ({
	isWaiting,
	onGiveUp,
}: {
	isWaiting: () => boolean;
	onGiveUp: () => void;
}) => {
	const timer = setTimeout(() => {
		if (isWaiting()) onGiveUp();
	}, SAFARI_VIDEO_FALLBACK_MS);

	onBeforeUnmount(() => clearTimeout(timer));
};
