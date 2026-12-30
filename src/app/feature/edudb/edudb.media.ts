import { IMAGE_LOADER, type ImageLoaderConfig } from '@angular/common';

const appSubjects: Record<string, string> = {
	coder: 'software',
	realestate: 'real-estate',
	trainup: 'fitness',
};

// The remaining subject photos have a 576 × 384 source.
const fullSizeSubjects = new Set([
	'astronomy', 'chemistry', 'chess', 'english', 'french', 'geography', 'german',
	'history', 'informatics', 'polish', 'spanish', 'ukrainian', 'ukrainian-literature',
]);
const standardSizeVariants = new Set([
	'biology', 'business', 'cooking', 'fitness', 'languages', 'maths', 'mechanics',
	'medicine', 'physics', 'real-estate', 'software',
]);

export const catalogPhotoLoader = {
	provide: IMAGE_LOADER,
	useValue: ({ src, width }: ImageLoaderConfig) =>
		src === 'images/learning-with-mentor.jpg' && width === 600
			? 'images/learning-with-mentor-600.jpg'
			: width === 384 || width === 768
			? src.replace('images/', 'images/responsive/').replace('.webp', `-${width}.webp`)
			: src,
};

export const cardPhotoSizes =
	'(max-width: 540px) 92vw, (max-width: 760px) 46vw, (max-width: 1280px) 30vw, 380px';
export const detailPhotoSizes = '(max-width: 760px) 92vw, (max-width: 1280px) 41vw, 570px';

export function subjectPhoto(slug: string) {
	const width = slug === 'business-studio' ? 1536 : fullSizeSubjects.has(slug) ? 1440 : 576;
	let srcset = `${width}w`;
	if (width > 768) srcset = `384w, 768w, ${width}w`;
	else if (standardSizeVariants.has(slug)) srcset = `384w, ${width}w`;
	return {
		src: `images/${slug}.webp`,
		width,
		height: width * 2 / 3,
		srcset,
	};
}

export function appPhoto(slug: string) {
	return subjectPhoto(appSubjects[slug] ?? slug);
}
