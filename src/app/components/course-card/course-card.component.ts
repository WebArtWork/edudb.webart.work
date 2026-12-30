import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { Course } from '../../feature/edudb/edudb.models';
import { getCategory } from '../../feature/edudb/edudb.queries';
import { levelNames } from '../../feature/groups/group.models';

/** A course of an academy. */
@Component({
	selector: 'app-course-card',
	imports: [RouterLink, TranslateDirective],
	template: `
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-lg font-bold text-[var(--c-text-strong)]" [translate]="course().name">
				{{ course().name }}
			</h3>
			@if (level(); as level) {
				<span class="stat-chip text-sm font-semibold" [translate]="level">{{ level }}</span>
			}
		</div>
		@if (category(); as category) {
			<a
				class="theme-focus text-sm text-[var(--c-text-muted)] underline"
				[routerLink]="['/category', course().category]"
				[translate]="category"
				>{{ category }}</a
			>
		}
		@if (course().description; as description) {
			<p class="mt-3 text-[var(--c-text)]" [translate]="description">{{ description }}</p>
		}
		<ul class="group-facts">
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>
				<span><span translate>Weeks</span>: {{ course().weeks }}</span>
			</li>
			<li>
				<span class="material-symbols-outlined" aria-hidden="true">payments</span>
				@if (course().price) {
					<span><span translate>Price</span>: {{ course().price }} ₴</span>
				} @else {
					<span translate>Free</span>
				}
			</li>
		</ul>
	`,
	host: { class: 'group-card block' },
})
export class CourseCardComponent {
	readonly course = input.required<Course>();

	protected readonly level = computed(() => levelNames[this.course().level] ?? '');
	protected readonly category = computed(() => getCategory(this.course().category)?.name);
}
