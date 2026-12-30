import { Component, computed, inject, input } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { getBusiness, injectText } from '../../feature/edudb/businesses.queries';
import { getCategory } from '../../feature/edudb/edudb.queries';
import { awardKinds, type Award } from '../../feature/work/work.models';

/** The achievements of a student: the icon tells who gave it (an app, a teacher or a business owner). */
@Component({
	selector: 'app-award-tags',
	template: `
		<ul class="flex flex-wrap gap-2">
			@for (tag of tags(); track tag.id) {
				<li class="stat-chip items-center text-sm font-semibold" [title]="tag.kind">
					<span class="material-symbols-outlined text-base" aria-hidden="true">{{
						tag.icon
					}}</span>
					{{ tag.skill }}<span class="sr-only">, {{ tag.kind }}</span>
					@if (tag.count > 1) {
						<span>× {{ tag.count }}</span>
					}
				</li>
			}
		</ul>
	`,
	host: { class: 'block' },
})
export class AwardTagsComponent {
	private readonly _translate = inject(TranslateService);
	private readonly _text = injectText();

	readonly awards = input.required<Award[]>();

	/** One tag for a skill of each kind; several teachers can have confirmed the same one. */
	protected readonly tags = computed(() => {
		const groups = new Map<string, { award: Award; count: number }>();

		for (const award of this.awards()) {
			const id = `${award.kind}-${award.skill}`;

			groups.set(id, { award, count: (groups.get(id)?.count ?? 0) + 1 });
		}

		return [...groups].map(([id, { award, count }]) => {
			const business = award.kind === 'owner' ? getBusiness(award.skill) : undefined;
			const name = getCategory(award.skill)?.name ?? award.skill;

			return {
				id,
				count,
				icon: awardKinds[award.kind].icon,
				kind: this._translate.translate(awardKinds[award.kind].label)(),
				skill: business ? this._text()(business.name) : this._translate.translate(name)(),
			};
		});
	});
}
