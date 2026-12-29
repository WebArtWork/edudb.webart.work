import { Component, computed, input, model } from '@angular/core';

export interface FilterOption {
	value: string;
	/** Already translated. */
	label: string;
}

/** A dropdown with an icon. The first option is the default one. */
@Component({
	selector: 'app-filter-select',
	template: `
		<span class="material-symbols-outlined" aria-hidden="true">{{ icon() }}</span>
		<span class="filter-select-value" aria-hidden="true">{{ current() }}</span>
		<span class="material-symbols-outlined" aria-hidden="true">expand_more</span>
		<select autocomplete="off" [attr.aria-label]="label()" (change)="choose($event)">
			@for (option of options(); track option.value) {
				<option [value]="option.value" [selected]="option.value === value()">
					{{ option.label }}
				</option>
			}
		</select>
	`,
	host: { class: 'filter-select' },
})
export class FilterSelectComponent {
	readonly icon = input.required<string>();
	/** For screen readers. */
	readonly label = input.required<string>();
	readonly options = input.required<FilterOption[]>();
	readonly value = model.required<string>();

	/** The select itself cannot shorten a long name, so its text is drawn separately. */
	protected readonly current = computed(
		() =>
			(this.options().find(({ value }) => value === this.value()) ?? this.options()[0])
				?.label ?? '',
	);

	protected choose(event: Event) {
		this.value.set((event.target as HTMLSelectElement).value);
	}
}
