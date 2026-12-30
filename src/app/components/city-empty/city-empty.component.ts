import { Component, inject, input } from '@angular/core';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { CityService } from '../../feature/edudb/city.service';

/** Shown instead of a list that has nothing for the city chosen in the top bar. */
@Component({
	selector: 'app-city-empty',
	imports: [TranslateDirective],
	template: `
		<p role="status" class="text-[var(--c-text-muted)]" [translate]="text()">{{ text() }}</p>
		<button
			type="button"
			class="text-link theme-focus min-h-11 cursor-pointer"
			(click)="cityService.choose('')"
			translate
		>
			Show all cities
		</button>
	`,
	host: { class: 'block' },
})
export class CityEmptyComponent {
	readonly text = input.required<string>();

	protected readonly cityService = inject(CityService);
}
