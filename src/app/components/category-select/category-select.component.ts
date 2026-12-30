import { Component, computed, inject, model } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { categories } from '../../feature/edudb/edudb.data';
import { FilterSelectComponent } from '../filter-select/filter-select.component';

/** The dropdown of the EduDB categories. The value is the slug, empty for all of them. */
@Component({
	selector: 'app-category-select',
	imports: [FilterSelectComponent],
	template: `
		<app-filter-select
			class="rating-category"
			icon="category"
			[label]="label()"
			[options]="options()"
			[(value)]="value"
		/>
	`,
	host: { class: 'contents' },
})
export class CategorySelectComponent {
	private readonly _translate = inject(TranslateService);

	readonly value = model.required<string>();

	protected readonly label = this._translate.translate('Category');
	protected readonly options = computed(() => [
		{ value: '', label: this._translate.translate('All categories')() },
		...categories.map(({ slug, name }) => ({
			value: slug,
			label: this._translate.translate(name)(),
		})),
	]);
}
