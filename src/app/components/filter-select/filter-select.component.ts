import {
	afterNextRender,
	Component,
	computed,
	ElementRef,
	inject,
	Injector,
	input,
	model,
	signal,
	viewChild,
} from '@angular/core';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { searchText } from '../../feature/search-text';

export interface FilterOption {
	/** Searched too, so an English name works in Ukrainian. */
	value: string;
	/** Already translated. */
	label: string;
}

let count = 0;

/** A dropdown with an icon and a search in place of the chosen name. The first option is the default one. */
@Component({
	selector: 'app-filter-select',
	imports: [TranslateDirective],
	template: `
		<span class="material-symbols-outlined" aria-hidden="true">{{ icon() }}</span>
		<span class="filter-select-value">
			<span aria-hidden="true">{{ current() }}</span>
			<input
				#field
				type="text"
				role="combobox"
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				enterkeyhint="done"
				aria-autocomplete="list"
				[attr.aria-label]="label()"
				[attr.aria-expanded]="open()"
				[attr.aria-controls]="open() ? id : null"
				[attr.aria-activedescendant]="open() && shown().length ? id + '-' + active() : null"
				[placeholder]="current()"
				[value]="open() ? query() : current()"
				(focus)="field.select()"
				(blur)="close()"
				(input)="search(field.value)"
				(keydown)="press($event)"
			/>
		</span>
		<span class="material-symbols-outlined" aria-hidden="true">expand_more</span>
		@if (open()) {
			<div class="filter-select-panel">
				<ul #list role="listbox" [id]="id" [attr.aria-label]="label()">
					@for (option of shown(); track option.value; let index = $index) {
						<li
							role="option"
							[id]="id + '-' + index"
							[class.is-active]="index === active()"
							[attr.aria-selected]="option.value === value()"
							(pointermove)="active.set(index)"
							(click)="choose(option)"
						>
							{{ option.label }}
						</li>
					}
				</ul>
				@if (!shown().length) {
					<p role="status" translate>Nothing found</p>
				}
			</div>
		}
	`,
	host: {
		class: 'filter-select',
		'[class.is-open]': 'open()',
		'(mousedown)': 'keepFocus($event)',
		'(click)': 'toggle($event)',
	},
})
export class FilterSelectComponent {
	private readonly _injector = inject(Injector);
	private readonly _field = viewChild.required<ElementRef<HTMLInputElement>>('field');
	private readonly _list = viewChild<ElementRef<HTMLElement>>('list');

	readonly icon = input.required<string>();
	/** For screen readers. */
	readonly label = input.required<string>();
	readonly options = input.required<FilterOption[]>();
	readonly value = model.required<string>();

	protected readonly id = `filter-select-${count++}`;
	protected readonly open = signal(false);
	protected readonly query = signal('');
	/** The option that Enter chooses, as an index of the shown ones. */
	protected readonly active = signal(0);

	protected readonly current = computed(
		() =>
			(this.options().find(({ value }) => value === this.value()) ?? this.options()[0])
				?.label ?? '',
	);
	/** The names that start with the text go first. */
	protected readonly shown = computed(() => {
		const query = searchText(this.query());

		if (!query) return this.options();

		const found = this.options().filter(
			({ label, value }) =>
				searchText(label).includes(query) || searchText(value).includes(query),
		);
		const starts = ({ label, value }: FilterOption) =>
			searchText(label).startsWith(query) || searchText(value).startsWith(query);

		return [...found.filter(starts), ...found.filter((option) => !starts(option))];
	});

	/** A press on the list or an icon must not take the focus from the field, or the list closes. */
	protected keepFocus(event: Event) {
		if (event.target !== this._field().nativeElement) event.preventDefault();
	}

	protected toggle(event: Event) {
		const target = event.target as Element;
		const field = this._field().nativeElement;

		if (target.closest('.filter-select-panel')) return;

		if (!this.open()) {
			field.focus();
			this._show();
		} else if (target !== field) this.close();
	}

	protected search(text: string) {
		this.query.set(text);
		this.open.set(true);
		this._activate(0);
	}

	protected press(event: KeyboardEvent) {
		// Enter also ends the input of some languages
		if (event.isComposing) return;

		const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

		if (step) {
			event.preventDefault();

			const total = this.shown().length;

			if (!this.open()) this._show();
			else if (total) this._activate((this.active() + step + total) % total);
		} else if (event.key === 'Enter') {
			event.preventDefault();

			const option = this.shown()[this.active()];

			if (!this.open()) this._show();
			else if (option) this.choose(option);
		} else if (event.key === 'Escape' && this.open()) {
			event.preventDefault();
			this.close();
		}
	}

	protected choose({ value }: FilterOption) {
		this.close();
		this.value.set(value);

		// puts the keyboard of a phone away
		if (matchMedia('(pointer: coarse)').matches) this._field().nativeElement.blur();
	}

	protected close() {
		this.open.set(false);
		this.query.set('');

		const field = this._field().nativeElement;

		// the next text typed here replaces the name
		if (field.matches(':focus'))
			afterNextRender(() => field.select(), { injector: this._injector });
	}

	private _show() {
		this.query.set('');
		this.open.set(true);
		this._activate(
			Math.max(
				0,
				this.options().findIndex(({ value }) => value === this.value()),
			),
		);
	}

	/** Marks an option and scrolls the list, not the page, to it. */
	private _activate(index: number) {
		this.active.set(index);
		afterNextRender(
			() => {
				const list = this._list()?.nativeElement;
				const item = list?.children[index] as HTMLElement | undefined;

				if (!list || !item) return;

				const top = item.offsetTop;
				const bottom = top + item.offsetHeight;

				if (index === 0) list.scrollTop = 0;
				else if (top < list.scrollTop) list.scrollTop = top;
				else if (bottom > list.scrollTop + list.clientHeight)
					list.scrollTop = bottom - list.clientHeight;
			},
			{ injector: this._injector },
		);
	}
}
