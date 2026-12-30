import { IMAGE_LOADER, type ImageLoaderConfig } from '@angular/common';

const appSubjects: Record<string, string> = {
	coder: 'software',
	realestate: 'real-estate',
	trainup: 'fitness',
};

// The remaining subject photos have a 576 × 384 source.
const fullSizeSubjects = new Set([
	'astronomy', 'chemistry', 'chess', 'english', 'french', 'geography', 'german',
	'history', 'informatics', 'music', 'polish', 'spanish', 'ukrainian', 'ukrainian-literature',
]);
const standardSizeVariants = new Set([
	'biology', 'business', 'cooking', 'fitness', 'languages', 'maths', 'mechanics',
	'medicine', 'physics', 'real-estate', 'software',
]);

export const catalogPhotoLoader = {
	provide: IMAGE_LOADER,
	useValue: ({ src, width }: ImageLoaderConfig) =>
		src === 'images/learning-with-mentor.jpg' && width
			? `images/learning-with-mentor-${width}.webp`
			: width === 384 || width === 576 || width === 768
				? src.replace('images/', 'images/responsive/').replace('.webp', `-${width}.webp`)
				: src,
};

export const cardPhotoSizes =
	'(max-width: 540px) 92vw, (max-width: 760px) 46vw, (max-width: 1280px) 30vw, 380px';
export const detailPhotoSizes = '(max-width: 760px) 92vw, (max-width: 1280px) 41vw, 570px';

export function subjectPhoto(slug: string) {
	const width = slug === 'business-studio' ? 1536 : fullSizeSubjects.has(slug) ? 1440 : 576;
	const small = width > 576 || standardSizeVariants.has(slug) ? '384w, 576w' : '576w';
	return {
		src: `images/${slug}.webp`,
		width,
		height: width * 2 / 3,
		/** For cards. A phone with a dense screen would take the largest file for a small card. */
		srcset: small,
		detailSrcset: width > 576 ? `${small}, 768w` : small,
	};
}

export function appPhoto(slug: string) {
	return subjectPhoto(appSubjects[slug] ?? slug);
}
