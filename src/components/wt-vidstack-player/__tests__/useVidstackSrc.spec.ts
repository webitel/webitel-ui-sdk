import { useVidstackSrc } from '../composables/useVidstackSrc';

const playedSrc = (src: string) =>
	(
		useVidstackSrc({
			src,
			type: 'video/mp4',
		}).normalizedSrcObject.value as {
			src: string;
		}
	).src;

describe('useVidstackSrc', () => {
	it('plays a recording from /stream', () => {
		expect(playedSrc('/api/storage/recordings/7/download?access_token=t')).toBe(
			'/api/storage/recordings/7/stream?access_token=t',
		);
	});

	it('keeps a signed link where it points: the signature covers its path', () => {
		const signed =
			'/any/file/download?domain_id=1&expires=1&source=file&uuid=u&signature=s';

		expect(playedSrc(signed)).toBe(signed);
	});
});
