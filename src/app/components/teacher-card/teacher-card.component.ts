import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Teacher } from '../../feature/edudb/edudb.data';
import { hueOf, initials } from '../../feature/edudb/edudb.queries';
import { RatingPlacesComponent } from '../rating-places/rating-places.component';

@Component({
	selector: 'app-teacher-card',
	imports: [RatingPlacesComponent, RouterLink],
	template: `
		<div
			class="theme-interactive relative flex h-full flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] p-5 hover:border-[var(--c-primary)]"
		>
			<div class="flex items-center gap-3">
				@if (photo()) {
					<img
						class="h-12 w-12 flex-none rounded-full"
						[src]="photo()"
						alt=""
						width="48"
						height="48"
						referrerpolicy="no-referrer"
					/>
				} @else {
					<span
						class="grid h-12 w-12 flex-none place-items-center rounded-full text-base font-bold text-white"
						[style.background]="'hsl(' + hue() + ' 55% 38%)'"
						aria-hidden="true"
					>
						{{ initials() }}
					</span>
				}
				<div>
					<h3 class="text-base font-semibold text-[var(--c-text-strong)]">
						<a class="card-link" routerLink="/teachers" [fragment]="teacher().slug">{{
							teacher().name
						}}</a>
					</h3>
					<p class="text-sm text-[var(--c-text-muted)]">{{ teacher().role }}</p>
				</div>
			</div>
			@if (teacher().short) {
				<p class="text-sm leading-6 text-[var(--c-text)]">{{ teacher().short }}</p>
			}
			<app-rating-places
				class="mt-auto"
				kind="teachers"
				[slug]="teacher().slug"
				[categories]="category() ? [category()] : teacher().categories"
				[row]="true"
			/>
		</div>
	`,
})
export class TeacherCardComponent {
	readonly teacher = input.required<Teacher>();
	/** The category of the list; only its places are shown then. */
	readonly category = input('');

	protected photo() {
		const url = this.teacher().photoUrl;

		return url.startsWith('https://') ? url : '';
	}

	protected hue() {
		return hueOf(this.teacher().slug);
	}

	protected initials() {
		return initials(this.teacher().name);
	}
}
