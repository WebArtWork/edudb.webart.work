import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { businessRoles } from '../../feature/edudb/business-roles.data';
import { injectText } from '../../feature/edudb/businesses.queries';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { Job } from '../../feature/work/work.models';

/** The role, the company, the place, the pay and the hours of a job. */
@Component({
	selector: 'app-job-facts',
	imports: [RouterLink, TranslateDirective],
	template: `
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-lg font-bold text-[var(--c-text-strong)]">{{ role() }}</h3>
			@if (job().adult) {
				<span class="stat-chip text-sm font-semibold" translate>Only 18+</span>
			}
		</div>
		<p class="text-sm">
			<a
				class="theme-focus text-[var(--c-text-muted)] underline-offset-4 hover:underline"
				[routerLink]="['/business', job().business]"
				[fragment]="job().companySlug"
				>{{ job().company }}</a
			>
		</p>
		<ul class="group-facts">
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">location_on</span>
				<span [translate]="job().city">{{ job().city }}</span>
			</li>
			@if (job().pay) {
				<li>
					<span class="material-symbols-outlined" aria-hidden="true">payments</span>
					<span>{{ job().pay }}</span>
				</li>
			}
			@if (job().hours) {
				<li>
					<span class="material-symbols-outlined" aria-hidden="true">schedule</span>
					<span>{{ job().hours }}</span>
				</li>
			}
		</ul>
		@if (job().description) {
			<p class="mt-3 whitespace-pre-line break-words text-[var(--c-text)]">
				{{ job().description }}
			</p>
		}
	`,
	host: { class: 'block' },
})
export class JobFactsComponent {
	private readonly _text = injectText();

	readonly job = input.required<Job>();

	protected readonly role = computed(() => {
		const { business, role } = this.job();
		const found = Object.entries(businessRoles)
			.find(([slug]) => slug === business)?.[1]
			.roles.find(({ name }) => name.en === role);

		return found ? this._text()(found.name) : role;
	});
}
