import { Component, computed, inject, input, resource } from '@angular/core';
import { categoriesOfBusiness } from '../../feature/edudb/business-people';
import { CityService } from '../../feature/edudb/city.service';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { Company } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';
import { AwardTagsComponent } from '../award-tags/award-tags.component';
import { CityEmptyComponent } from '../city-empty/city-empty.component';
import { ProposalFormComponent } from '../proposal-form/proposal-form.component';
import { StudentLinkComponent } from '../student-link/student-link.component';

/** Owner: the students available for this kind of business, with the form to send them a proposal. */
@Component({
	selector: 'app-company-students',
	imports: [
		AwardTagsComponent,
		CityEmptyComponent,
		ProposalFormComponent,
		StudentLinkComponent,
		TranslateDirective,
	],
	template: `
		<h2 class="page-section-title mb-1 text-2xl font-bold" translate>Students</h2>
		<p class="mb-4 text-[var(--c-text-muted)]" translate>
			They want to work in a business like yours and have proved a skill for it.
		</p>
		@if (students.error() || mine.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else if (!students.hasValue() || !mine.hasValue()) {
			<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
		} @else if (!students.value().length) {
			<p class="text-[var(--c-text-muted)]" translate>No students available yet.</p>
		} @else {
			<ul class="grid gap-3">
				@for (student of inCity(); track student.uid) {
					<li class="group-card">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h3 class="text-lg font-bold text-[var(--c-text-strong)]">
								<app-student-link [uid]="student.uid" [name]="student.name" />
							</h3>
							@if (!student.adult) {
								<span class="stat-chip text-sm font-semibold" translate
									>16-17 years</span
								>
							}
						</div>
						<p
							class="mb-3 text-sm text-[var(--c-text-muted)]"
							[translate]="student.city"
						>
							{{ student.city }}
						</p>
						<app-award-tags [awards]="student.awards" />
						<app-proposal-form
							class="mt-4"
							[student]="student"
							[jobs]="mine.value().jobs"
							[applications]="mine.value().applications"
							(sent)="mine.reload()"
						/>
					</li>
				} @empty {
					<li>
						<app-city-empty text="No students in this city yet." />
					</li>
				}
			</ul>
		}
	`,
	host: { class: 'block' },
})
export class CompanyStudentsComponent {
	private readonly _city = inject(CityService);
	private readonly _work = inject(WorkService);

	readonly company = input.required<Company>();

	protected readonly students = resource({
		params: () => this.company().business,
		loader: ({ params }) => this._work.candidates(params, categoriesOfBusiness(params), true),
	});
	protected readonly inCity = computed(() =>
		this.students.hasValue()
			? this.students
					.value()
					.filter(
						({ uid, city }) => uid !== this.company().uid && this._city.matches(city),
					)
			: [],
	);
	protected readonly mine = resource({
		params: () => this.company().uid,
		loader: ({ params }) => this._work.offersOf(params),
	});
}
