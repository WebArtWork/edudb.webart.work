import { Component, computed } from '@angular/core';
import { injectText } from '../../feature/edudb/businesses.queries';
import { roadmap } from './roadmap.data';

/**
 * The draft of the marketing and money plan. Nothing links here and search engines are asked not to list it,
 * but the address and the code are public. Points are numbered through, so they are easy to name.
 */
@Component({
	template: `
		<article class="directory-page">
			<h1 class="page-section-title text-4xl">{{ title() }}</h1>
			<p class="mt-3 max-w-[70ch] text-[var(--c-text-muted)]">{{ note() }}</p>

			@for (section of sections; track $index) {
				<section class="mt-10 max-w-[75ch]">
					<h2 class="page-section-title mb-3 text-2xl">{{ text()(section.title) }}</h2>
					<ol class="list-decimal space-y-2 pl-10 text-[var(--c-text)]" [start]="section.start">
						@for (item of section.items; track $index) {
							<li>{{ text()(item) }}</li>
						}
					</ol>
				</section>
			}
		</article>
	`,
})
export class RoadmapComponent {
	protected readonly text = injectText();
	protected readonly sections = roadmap.map((section, index) => ({
		...section,
		start: 1 + roadmap.slice(0, index).reduce((sum, earlier) => sum + earlier.items.length, 0),
	}));
	protected readonly title = computed(() =>
		this.text()({ en: 'Roadmap: marketing and money', ua: 'План: маркетинг і заробіток' }),
	);
	protected readonly note = computed(() =>
		this.text()({
			en: 'A draft to discuss and cut. Prices, dates and targets are proposals, not research.',
			ua: 'Чернетка для обговорення й скорочення. Ціни, строки та цілі є пропозиціями, а не дослідженням.',
		}),
	);
}
