import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** The name of a student, which opens their page. */
@Component({
	selector: 'app-student-link',
	imports: [RouterLink],
	template: `
		<a
			class="theme-focus text-[var(--c-text-strong)] underline-offset-4 hover:underline"
			routerLink="/students"
			[fragment]="uid()"
			>{{ name() || '-' }}</a
		>
	`,
})
export class StudentLinkComponent {
	readonly uid = input.required<string>();
	readonly name = input.required<string>();
}
