import {
	Component,
	DestroyRef,
	ElementRef,
	afterNextRender,
	computed,
	inject,
	input,
	signal,
	viewChild,
} from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { TranslateDirective } from '../../feature/i18n/translate.directive';

@Component({
	selector: 'app-scroll-table',
	imports: [TranslateDirective],
	host: { class: 'block min-w-0' },
	template: `
		@if (overflowing()) {
			<p class="mb-2 flex items-center gap-2 text-sm text-[var(--c-text-muted)]">
				<span class="material-symbols-outlined" aria-hidden="true">swap_horiz</span>
				<span translate>Scroll sideways for more columns</span>
			</p>
		}
		<div
			#viewport
			class="table-viewport theme-focus overflow-x-auto rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)]"
			[class.table-overflows]="overflowing()"
			[attr.tabindex]="overflowing() ? 0 : null"
			[attr.role]="overflowing() ? 'region' : null"
			[attr.aria-label]="regionLabel()"
		>
			<ng-content />
		</div>
	`,
})
export class ScrollTableComponent {
	readonly label = input('Ranking table');
	protected readonly overflowing = signal(false);
	private readonly _viewport = viewChild.required<ElementRef<HTMLDivElement>>('viewport');
	private readonly _translate = inject(TranslateService);
	protected readonly regionLabel = computed(() =>
		this.overflowing() ? this._translate.translate(this.label())() : null,
	);

	constructor() {
		const destroyRef = inject(DestroyRef);
		afterNextRender({
			read: () => {
				const viewport = this._viewport().nativeElement;
				const update = () => this.overflowing.set(viewport.scrollWidth > viewport.clientWidth + 1);
				const observer = new ResizeObserver(update);
				observer.observe(viewport);
				const table = viewport.querySelector('table');
				if (table) observer.observe(table);
				destroyRef.onDestroy(() => observer.disconnect());
				update();
			},
		});
	}
}
