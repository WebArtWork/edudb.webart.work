import { Component, computed, inject } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { cities } from '../../feature/edudb/cities.data';
import { CityService } from '../../feature/edudb/city.service';
import { FilterSelectComponent } from '../filter-select/filter-select.component';

/** The city for all pages, shown in the top bar. */
@Component({
	selector: 'app-city-select',
	imports: [FilterSelectComponent],
	template: `
		<app-filter-select
			icon="location_on"
			[label]="label()"
			[options]="options()"
			[value]="cityService.city()"
			(valueChange)="cityService.choose($event)"
		/>
	`,
	host: { class: 'block min-w-0' },
})
export class CitySelectComponent {
	private readonly _translate = inject(TranslateService);

	protected readonly cityService = inject(CityService);
	protected readonly label = this._translate.translate('City');
	/** In the alphabetical order of the language on screen. */
	protected readonly options = computed(() => [
		{ value: '', label: this._translate.translate('All cities')() },
		...cities
			.map((value) => ({ value, label: this._translate.translate(value)() }))
			.sort((a, b) => a.label.localeCompare(b.label, 'uk')),
	]);
}
