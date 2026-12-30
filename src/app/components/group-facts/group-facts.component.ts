import { Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '@wawjs/ngx-translate';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { getCategory } from '../../feature/edudb/edudb.queries';
import { endTime, levelNames, type Group } from '../../feature/groups/group.models';

/** 5 January 2026 is a Monday. */
const dayDate = (day: number) => new Date(2026, 0, 4 + day);
const dateOf = (iso: string) => new Date(`${iso}T00:00`);

/** The title, level, hours and period of a group class. */
@Component({
	selector: 'app-group-facts',
	imports: [TranslateDirective],
	template: `
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-lg font-bold text-[var(--c-text-strong)]">{{ group().title }}</h3>
			<span class="stat-chip text-sm font-semibold" [translate]="level()">{{ level() }}</span>
		</div>
		@if (category(); as category) {
			<p class="text-sm text-[var(--c-text-muted)]" [translate]="category">{{ category }}</p>
		}
		<ul class="group-facts">
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">schedule</span>
				<span>
					<strong>{{ days() }}</strong
					>, {{ group().time }}–{{ end() }} (<span translate>Kyiv time</span>)
				</span>
			</li>
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>
				<span>{{ period() }}</span>
			</li>
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">{{
					group().format === 'online' ? 'videocam' : 'location_on'
				}}</span>
				<span [translate]="format()">{{ format() }}</span>
			</li>
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">group</span>
				<span>
					<span translate>Seats taken</span>: {{ group().taken }} / {{ group().seats }}
				</span>
			</li>
		</ul>
	`,
	host: { class: 'block' },
})
export class GroupFactsComponent {
	private readonly _language = inject(LanguageService).language;

	readonly group = input.required<Group>();

	protected readonly level = computed(() => levelNames[this.group().level] ?? '');
	protected readonly category = computed(() => getCategory(this.group().category)?.name);
	protected readonly end = computed(() => endTime(this.group()));
	protected readonly format = computed(() =>
		this.group().format === 'online' ? 'Online' : 'In person',
	);
	private readonly _locale = computed(() => (this._language() === 'ua' ? 'uk' : 'en-GB'));
	protected readonly days = computed(() => {
		const day = new Intl.DateTimeFormat(this._locale(), { weekday: 'short' });

		return this.group()
			.days.map((value) => day.format(dayDate(value)))
			.join(', ');
	});
	protected readonly period = computed(() =>
		new Intl.DateTimeFormat(this._locale(), {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
		}).formatRange(dateOf(this.group().startsOn), dateOf(this.group().endsOn)),
	);
}
