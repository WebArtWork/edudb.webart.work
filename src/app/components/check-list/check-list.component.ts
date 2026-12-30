import { Component, input, model, output } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';

export interface CheckOption {
	value: string;
	/** In the language of the page. */
	label: string;
}

/** Several choices out of a list, as checkboxes. It is a form control: the value has the chosen `value`s. */
@Component({
	selector: 'app-check-list',
	template: `
		<div class="flex flex-wrap gap-2">
			@for (option of options(); track option.value) {
				<label class="group-button theme-interactive flex items-center gap-2">
					<input
						type="checkbox"
						[checked]="value().includes(option.value)"
						[disabled]="disabled()"
						(change)="toggle(option.value)"
					/>
					{{ option.label }}
				</label>
			}
		</div>
	`,
	host: { class: 'block' },
})
export class CheckListComponent implements FormValueControl<string[]> {
	readonly options = input.required<CheckOption[]>();
	readonly value = model<string[]>([]);
	readonly disabled = input(false);
	readonly touch = output<void>();

	protected toggle(slug: string) {
		// in the order of the options, whatever was clicked first
		this.value.update((chosen) =>
			this.options()
				.map(({ value }) => value)
				.filter((value) => chosen.includes(value) !== (value === slug)),
		);
		this.touch.emit();
	}
}
